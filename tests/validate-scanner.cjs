const assert=require('node:assert/strict');const {create,TTL}=require('../assets/completion-scanner.js');let checks=0;
const verify=(value,message)=>{assert.ok(value,message);checks++;};
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const initial={profileId:'fixture-profile',baseUrl:'https://api.one-qa.blendvision.io',orgId:'synthetic-org',siteId:'synthetic-site',lang:'ja-JP',token:'synthetic-private-token'};
const response=body=>new Response(JSON.stringify(body),{headers:{'content-type':'application/json'}});
async function main(){
  let context={...initial},foreground=false,calls=[],changes=[],inflight=0,max=0,clock=1000,mode='normal',release;
  let gate=Promise.resolve();
  const scanner=create({capture:()=>({...context}),foreground:()=>foreground,now:()=>clock,
    inspect:async(vod,read)=>({id:vod.id,subs:(await read('/bv/cms/v1/vods/'+vod.id+'/subtitles')).subtitles}),
    onChange:value=>changes.push(value),transport:async(url,options)=>{
      calls.push({url,method:options.method,org:options.headers['x-bv-org-id'],token:options.headers.Authorization,signal:options.signal});
      if(url.includes('items_per_page')){
        const page=Number(new URL(url).searchParams.get('current_page')),count=mode==='duplicate'?53:9;
        let ids=Array.from({length:count},(_,i)=>'v'+i).slice((page-1)*50,page*50);
        if(mode==='duplicate'&&page===2)ids=['v0'];return response({vods:ids.map(id=>({id})),pagination:{total_items:count}});
      }
      inflight++;max=Math.max(max,inflight);try{await gate;await sleep(15);return response({subtitles:[]});}finally{inflight--;}
    }});
  const first=scanner.start();verify(scanner.running(),'Read-only scan starts without a global operation lock');
  verify(scanner.snapshot()===null,'In-progress results cannot become an executable snapshot');
  verify(await first!==null,'Normal full-library scan completes');
  verify(scanner.snapshot().total===9&&scanner.snapshot().records.length===9,'All videos are inspected before a complete snapshot');
  verify(max===3,'Background reads have bounded concurrency of three');
  verify(changes.some(s=>s.phase==='scanning'&&s.done>0&&s.done<s.total),'Progress includes provisional intermediate records');
  verify(!scanner.running()&&scanner.status().phase==='complete','Completed run releases only its own state');
  verify(calls.every(c=>c.method==='GET'&&c.org===initial.orgId&&c.token==='Bearer '+initial.token),'Requests use captured headers and read methods');
  verify(!JSON.stringify(scanner.status()).includes(initial.token),'Public progress never exposes the token');
  verify(scanner.snapshot()===scanner.snapshot(),'Repeated access reuses the fresh complete snapshot');
  clock+=TTL+1;verify(scanner.snapshot()===null,'Complete results expire after five minutes');clock=1000;
  context.profileId='different-profile';verify(scanner.snapshot()===null,'Same Org and token in another profile cannot reuse results');context={...initial};
  foreground=true;const before=calls.length,paused=scanner.start();await sleep(100);verify(calls.length===before,'Foreground operations take priority over background reads');foreground=false;verify(await paused!==null,'Paused background scan resumes after foreground work');
  gate=new Promise(resolve=>{release=resolve;});const cancelled=scanner.start();await sleep(20);scanner.stop();
  verify(scanner.status().phase==='stopped'&&!scanner.running()&&scanner.snapshot()===null,'Stop immediately removes the partial run and cached result');
  verify(calls.filter(c=>!c.url.includes('items_per_page')).slice(-3).every(c=>c.signal.aborted),'Stop aborts in-flight requests');
  const stops=changes.length;release();await cancelled;verify(changes.length===stops,'Late cancelled responses do not republish progress');
  gate=Promise.resolve();verify(await scanner.start()!==null,'A fresh run can restart after cancellation');
  gate=new Promise(resolve=>{release=resolve;});const old=scanner.start();await sleep(20);scanner.stop('context');context={...initial,orgId:'new-tenant'};
  gate=Promise.resolve();const newer=scanner.start();release();await old;verify(await newer!==null&&scanner.snapshot().total===9,'Old completions cannot clear or overwrite a newer context run');
  verify(calls.slice(-9).every(c=>c.org==='new-tenant'),'Restart uses only the new captured Org');
  scanner.invalidate('changed');verify(scanner.snapshot()===null&&!scanner.running(),'Mutations invalidate all reusable scan results');
  mode='duplicate';verify(await scanner.start()===null&&scanner.status().phase==='failed','Duplicate pagination fails before any partial snapshot is published');
  mode='normal';gate=new Promise(resolve=>{release=resolve;});const mismatch=scanner.start();await sleep(20);context.orgId='silent-changed';release();await mismatch;
  verify(scanner.snapshot()===null&&scanner.status().phase==='stopped','Captured context is checked even if a normal UI cancellation hook is missed');
  let retryCalls=0,retryInFlight=0,retryMax=0,limited=false;
  const retry=create({capture:()=>({...initial}),foreground:()=>false,inspect:async(vod,read)=>({id:vod.id,subs:await read('/bv/cms/v1/vods/'+vod.id+'/subtitles')}),onChange:s=>{limited||=s.limited;},transport:async(url)=>{
    if(url.includes('items_per_page'))return response({vods:[{id:'retry'}],pagination:{total_items:1}});
    retryCalls++;retryInFlight++;retryMax=Math.max(retryMax,retryInFlight);try{return retryCalls===1?new Response('',{status:429,headers:{'Retry-After':'0'}}):response({subtitles:[]});}finally{retryInFlight--;}
  }});
  verify(await retry.start()!==null&&retryCalls===2,'429 reads retry conservatively instead of becoming missing');verify(limited&&retryMax===1,'Rate-limited scan reports reduced speed');
  let attempts=0;const failed=create({capture:()=>({...initial}),foreground:()=>false,inspect:async()=>({}),transport:async()=>{attempts++;return new Response('',{status:503,headers:{'Retry-After':'0'}});}});
  verify(await failed.start()===null&&attempts===3,'503 failures have bounded retries and never publish complete results');
  const timeout=create({capture:()=>({...initial}),foreground:()=>false,timeoutMs:15,inspect:async()=>({}),transport:(url,{signal})=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true}))});
  verify(await timeout.start()===null&&!timeout.running(),'A hung read times out and releases scan state');
  const readOnly=create({capture:()=>({...initial}),foreground:()=>false,inspect:async(vod,read)=>{await read('/bv/cms/v1/vods/'+vod.id,{write:true});},transport:async()=>response({vods:[{id:'readonly'}],pagination:{total_items:1}})});
  verify(await readOnly.start()===null,'Scanner cannot issue a write-shaped POST outside exact summary :fetch');
  verify(!calls.some(c=>!c.method||c.url.includes('undefined')),'No requests use an incomplete destination');
  console.log(`Validated ${checks} background concurrency, cancellation, stale-context protection, TTL, priority, retry and timeout checks. Mocked transport only.`);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
