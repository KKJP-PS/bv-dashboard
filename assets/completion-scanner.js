/* Context-pinned, cancellable read-only scans. No secrets or partial snapshots are exposed. */
(function(global,factory){const api=factory(global);if(typeof module==='object'&&module.exports)module.exports=api;else global.BVCompletionScanner=api;})(typeof window!=='undefined'?window:globalThis,function(global){
  'use strict';
  const TTL=5*60*1000,CONCURRENCY=3;
  function create({capture,foreground,inspect,onChange,transport=(...args)=>global.fetch(...args),now=()=>Date.now(),timeoutMs=30000}){
    let active=null,cache=null,sequence=0,last={phase:'idle',done:0,total:0,records:[],limited:false};
    const same=(a,b)=>a&&b&&['profileId','baseUrl','orgId','siteId','lang','token'].every(key=>a[key]===b[key]);
    const aborted=()=>new DOMException('Scan stopped','AbortError');
    function emit(value){last=value;onChange?.({...value});}
    function stop(reason='stopped'){
      const hadResult=!!cache;cache=null;const run=active;active=null;if(run)run.controller.abort();
      if(!run&&!hadResult&&last.phase==='idle')return;
      emit({phase:'stopped',reason,done:run?.done||0,total:run?.total||0,records:[],limited:false});
    }
    function valid(run){
      if(active!==run||run.controller.signal.aborted)throw aborted();
      if(!same(run.context,capture())){stop('context');throw aborted();}
    }
    async function delay(run,ms){
      valid(run);await new Promise((resolve,reject)=>{
        const signal=run.controller.signal;const cancel=()=>{clearTimeout(timer);reject(aborted());};
        const timer=setTimeout(()=>{signal.removeEventListener('abort',cancel);resolve();},ms);
        signal.addEventListener('abort',cancel,{once:true});
      });valid(run);
    }
    async function read(run,path,body){
      const readFetch=path==='/bv/cms/v2alpha1/summaries:fetch';
      if(!path.startsWith('/bv/cms/')||(body!==undefined&&!readFetch))throw Error('Only scan reads are allowed');
      for(let attempt=0;attempt<3;attempt++){
        valid(run);
        while(foreground()||run.inflight>=run.limit||now()<run.cooldown){await delay(run,50);}
        valid(run);run.inflight++;
        const controller=new AbortController(),cancel=()=>controller.abort();
        run.controller.signal.addEventListener('abort',cancel,{once:true});
        const timeout=setTimeout(()=>controller.abort(),timeoutMs);
        try{
          const response=await transport(run.context.baseUrl+path,{
            method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+run.context.token,'x-bv-org-id':run.context.orgId},
            ...(body===undefined?{}:{body:JSON.stringify(body)}),signal:controller.signal,redirect:'error'
          });
          valid(run);
          if([429,503].includes(response.status)){
            const retry=response.headers.get('Retry-After'),seconds=Number(retry);
            const wait=retry&&Number.isFinite(seconds)?seconds*1000:retry&&Number.isFinite(Date.parse(retry))?Date.parse(retry)-now():1000*2**attempt;
            run.limit=1;run.cooldown=Math.max(run.cooldown,now()+Math.min(30000,Math.max(250,wait)));
            publish(run);if(attempt<2)continue;
          }
          if(!response.ok)throw Error('Scan response '+response.status);
          const result=await response.json();valid(run);return result;
        }finally{clearTimeout(timeout);run.controller.signal.removeEventListener('abort',cancel);run.inflight--;}
      }
      throw Error('Scan read failed');
    }
    function publish(run){valid(run);emit({phase:'scanning',done:run.done,total:run.total,records:run.records.filter(Boolean),limited:run.limit===1});}
    async function work(run){
      try{
        const all=[],seen=new Set();let expectedTotal=null;
        for(let page=1;page<=10000;page++){
          const response=await read(run,'/bv/cms/v1/vods?current_page='+page+'&items_per_page=50');
          if(!Array.isArray(response?.vods))throw Error('Unknown list');
          const batch=response.vods,totalValue=response.pagination?.total_items;
          if(totalValue!==undefined&&totalValue!==null){
            const total=Number(totalValue);
            if(!['number','string'].includes(typeof totalValue)||typeof totalValue==='string'&&!totalValue.trim()||!Number.isSafeInteger(total)||total<0||expectedTotal!==null&&total!==expectedTotal)throw Error('Unknown list total');
            expectedTotal=total;
          }
          for(const vod of batch){if(typeof vod?.id!=='string'||!vod.id||seen.has(vod.id))throw Error('Unknown duplicate list');seen.add(vod.id);}
          all.push(...batch);
          if(expectedTotal!==null){if(all.length>expectedTotal||!batch.length&&all.length<expectedTotal)throw Error('Incomplete list');if(all.length===expectedTotal)break;}
          else if(batch.length<50)break;
          if(page===10000)throw Error('List limit');
        }
        valid(run);run.total=all.length;publish(run);let next=0;
        await Promise.all(Array.from({length:Math.min(CONCURRENCY,all.length)},async()=>{
          while(next<all.length){
            valid(run);const index=next++;
            const record=await inspect(all[index],(path,body)=>read(run,path,body));valid(run);
            run.records[index]=record;run.done++;publish(run);
          }
        }));
        valid(run);const snapshot={records:run.records,total:all.length,checkedAt:now(),defaultLanguage:run.context.lang};
        cache={context:run.context,snapshot};active=null;emit({phase:'complete',done:all.length,total:all.length,records:[],limited:run.limit===1});return snapshot;
      }catch(error){
        if(active===run){active=null;run.controller.abort();cache=null;emit({phase:'failed',done:run.done,total:run.total,records:[],limited:false});}
        return null;
      }
    }
    function start(){
      if(active)return active.promise;
      cache=null;const context=capture();if(!context?.token||!context.orgId||!context.baseUrl)return Promise.resolve(null);
      const run={id:++sequence,context:{...context},controller:new AbortController(),done:0,total:0,records:[],inflight:0,limit:CONCURRENCY,cooldown:0};
      active=run;publish(run);run.promise=work(run);return run.promise;
    }
    function snapshot(){return cache&&same(cache.context,capture())&&now()-cache.snapshot.checkedAt<TTL?cache.snapshot:null;}
    return Object.freeze({start,stop,invalidate:stop,snapshot,status:()=>({phase:last.phase,done:last.done,total:last.total,limited:last.limited}),running:()=>!!active,TTL,CONCURRENCY});
  }
  return Object.freeze({create,TTL,CONCURRENCY});
});
