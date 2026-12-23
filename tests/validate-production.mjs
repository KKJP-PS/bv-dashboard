import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../assets/pilot-safety.js',import.meta.url),'utf8');
let checks=0;const check=(value,message)=>{assert.ok(value,message);checks++;};
function harness(){
 const ids=new Map(),requests=[],handlers=new Map();let now=1000,response=()=>new Response('{}',{headers:{'content-type':'application/json'}}),dialogCount=0;
 class El{
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.listeners=new Map();this.value='';this.checked=false;this.hidden=false;this.disabled=false;this.isConnected=true;this.textContent='';this.attrs={};}
  set id(value){this._id=value;ids.set(value,this);}get id(){return this._id;}
  append(...children){for(const child of children){child.parent=this;this.children.push(child);}if(this===document.body&&children.some(el=>el.id==='production-write-dialog'))dialogCount++;}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(k,fn){if(!this.listeners.has(k))this.listeners.set(k,new Set());this.listeners.get(k).add(fn);}
  removeEventListener(k,fn){this.listeners.get(k)?.delete(fn);}
  emit(k,event={}){for(const fn of this.listeners.get(k)||[])fn({target:this,preventDefault(){},...event});}
  focus(){document.activeElement=this;}
  remove(){const walk=el=>{el.isConnected=false;ids.delete(el.id);el.children.forEach(walk);};walk(this);if(this.parent)this.parent.children=this.parent.children.filter(el=>el!==this);}
  closest(selector){if(selector==='[hidden]'){for(let el=this;el;el=el.parent)if(el.hidden)return el;}return null;}
  querySelectorAll(selector){const out=[];const walk=el=>{for(const child of el.children){if(['INPUT','BUTTON'].includes(child.tagName))out.push(child);walk(child);}};walk(this);return out;}
 }
 const document={readyState:'complete',activeElement:null,createElement:tag=>new El(tag),getElementById:id=>ids.get(id)||null,addEventListener(k,fn){if(!handlers.has('doc:'+k))handlers.set('doc:'+k,new Set());handlers.get('doc:'+k).add(fn);},removeEventListener(k,fn){handlers.get('doc:'+k)?.delete(fn);}};
 document.body=new El('body');document.documentElement={lang:'zh-Hant'};
 for(const id of ['s-base-url','s-token','s-org-id','s-site-id','pilot-qa-confirm','pilot-safety-status','pilot-safety-summary']){const el=new El('input');el.id=id;document.body.append(el);}
 const store=()=>{const data=new Map();return {data,getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};};
 const window={Request,document,localStorage:store(),sessionStorage:store(),fetch:async request=>{requests.push(request);return response(request);},addEventListener(k,fn){if(!handlers.has(k))handlers.set(k,new Set());handlers.get(k).add(fn);},removeEventListener(k,fn){handlers.get(k)?.delete(fn);},dispatchEvent(event){for(const fn of handlers.get(event.type)||[])fn(event);},CustomEvent:class{constructor(type){this.type=type;}}};
 class Clock extends Date{static now(){return now;}}
 vm.runInNewContext(source,{window,URL,Date:Clock},{filename:'pilot-safety.js'});
 const api=window.BVPilot;
 const set=(key,value,id)=>{api.setConfig(key,value);if(id)ids.get(id).value=value;};
 const production=()=>{set('base_url','https://api.one.blendvision.com','s-base-url');set('org_id','production-org','s-org-id');set('site_id','production-site','s-site-id');set('token','prod-fixture-token','s-token');};
 const get=id=>{const el=ids.get(id);assert.ok(el,id);return el;};
 const click=id=>get(id).emit('click');
 const approve=()=>{click('production-write-next');get('production-write-org').value='production-org';get('production-write-org').emit('input');get('production-write-risk').checked=true;get('production-write-risk').emit('change');check(!get('production-write-submit').disabled,'Exact Org and risk checkbox enable only the second confirmation');click('production-write-submit');};
 return {window,api,requests,ids,get,click,approve,production,set,document,dialogCount:()=>dialogCount,clock:value=>{now=value;},response:fn=>{response=fn;},emitDoc(k,target){for(const fn of handlers.get('doc:'+k)||[])fn({target});}};
}
const path='https://api.one.blendvision.com/bv/cms/v1/vods/video-1';
const headers={Authorization:'Bearer prod-fixture-token','x-bv-org-id':'production-org','Content-Type':'application/json'};
for(const method of ['POST','PUT','PATCH','DELETE']){
 const h=harness();h.production();const job=h.window.fetch(path,{method,headers,body:'{}'});
 check(h.requests.length===0,'No '+method+' request before confirmation');
 check(h.get('production-write-verification').hidden&&h.get('production-write-submit').hidden,'Second step is unavailable before first review');
 h.click('production-write-next');h.get('production-write-org').value='wrong-org';h.get('production-write-org').emit('input');h.get('production-write-risk').checked=true;h.get('production-write-risk').emit('change');
 check(h.get('production-write-submit').disabled,'Wrong Org cannot authorize '+method);
 h.get('production-write-org').value='production-org';h.get('production-write-org').emit('input');h.click('production-write-submit');await job;
 check(h.requests.length===1&&h.requests[0].method===method,'Confirmed '+method+' sent exactly once');check(h.requests[0].redirect==='error','Production write rejects redirects');
 check(!h.api.status().productionCommandAuthorized,'Grant expires after direct '+method);
 check(!h.window.localStorage.data.has('bv_token'),'No persistent production token');
}
for(const stage of ['review','verify']){
 const h=harness();h.production();let called=false;const job=h.api.withProductionWrite({action:'Generate subtitle',targets:'video-1'},async()=>{called=true;await h.window.fetch(path,{method:'PUT',headers});});
 if(stage==='verify')h.click('production-write-next');h.click('production-write-cancel');await assert.rejects(job,error=>error.name==='ProductionWriteCancelled');checks++;
 check(!called&&!h.requests.length,'Cancel '+stage+' never executes callback or API');check(!h.api.status().productionCommandAuthorized,'Cancelled grant never remains active');
}
{
 const h=harness();h.production();const job=h.api.withProductionWrite({action:'Batch subtitles',targets:'video-1, video-2'},async()=>{check(h.api.status().productionCommandAuthorized,'Command grant active inside callback');await h.window.fetch(path,{method:'PUT',headers});await h.window.fetch(path.replace('video-1','video-2'),{method:'PUT',headers});});
 check(!h.get('production-write-target').textContent.includes('prod-fixture-token'),'Dialog never exposes token');check(h.get('production-write-target').textContent.includes('production-site')&&h.get('production-write-target').textContent.includes('video-2'),'Dialog shows Site and affected IDs');
 h.approve();await job;check(h.requests.length===2&&h.dialogCount()===1,'One confirmed batch scope covers its writes without repeated dialogs');
 const again=h.window.fetch(path,{method:'PUT',headers});check(h.dialogCount()===2,'Next command always needs a new confirmation');h.click('production-write-cancel');await assert.rejects(again);checks++;
}
for(const change of ['org_id','site_id','token','base_url']){
 const h=harness();h.production();const job=h.api.withProductionWrite({action:'Edit',targets:'video-1'},async()=>{h.api.setConfig(change,'changed-value');await h.window.fetch(path,{method:'PATCH',headers});});h.approve();await assert.rejects(job);checks++;check(!h.requests.length,'Context change '+change+' cannot write with old grant');
}
{
 const h=harness();h.production();const job=h.api.withProductionWrite({action:'Edit'},async()=>{h.clock(1000+10*60*1000+1);await h.window.fetch(path,{method:'PUT',headers});});h.approve();await assert.rejects(job,/失效/);checks++;check(!h.requests.length,'Expired command does not re-prompt or write');
}
{
 const h=harness();h.production();const job=h.window.fetch(path,{method:'PUT',headers});h.get('s-org-id').value='draft-org';h.emitDoc('input',h.get('s-org-id'));await assert.rejects(job);checks++;check(!h.ids.has('production-write-dialog')&&!h.requests.length,'Draft editing closes pending confirmation without writes');
}
{
 const h=harness();h.production();const job=h.window.fetch(path,{method:'PUT',headers});h.window.dispatchEvent({type:'bv:page'});await assert.rejects(job);checks++;check(!h.requests.length,'Page navigation cancels pending approval');
}
{
 const h=harness();h.production();const job=h.window.fetch(path,{method:'PUT',headers});h.window.dispatchEvent({type:'bv:context'});await assert.rejects(job);checks++;check(!h.requests.length,'Context navigation cancels pending confirmation');
}
{
 const h=harness();h.production();await h.window.fetch(path,{headers});await h.window.fetch('https://api.one.blendvision.com/bv/cms/v2alpha1/summaries:fetch',{method:'POST',headers,body:'{}'});await h.window.fetch('https://api.one.blendvision.com/bv/cms/v1/library/files/file-1:download',{method:'POST',headers,body:'{}'});check(h.dialogCount()===0&&h.requests.length===3,'Production reads, summary fetch and subtitle download need no write approval');
 for(const url of ['https://api.one.blendvision.com/bv/cpm/v1alpha1/sites/other-site/contents','https://other.example.test/bv/cms/v1/vods','https://api.one-qa.blendvision.io/bv/cms/v1/vods']){await assert.rejects(h.window.fetch(url,{method:'PUT',headers}));checks++;}
 check(h.requests.length===3,'Cross Site/origin writes never reach transport');
 for(const bad of [{...headers,Authorization:'Bearer wrong'},{...headers,'x-bv-org-id':'other-org'}]){await assert.rejects(h.window.fetch(path,{method:'DELETE',headers:bad}));checks++;}
 check(h.dialogCount()===0,'Mismatched credential/org writes are rejected before asking confirmation');
}
{
 const h=harness();h.production();const job=h.window.fetch(path,{method:'PUT',headers});await assert.rejects(h.window.fetch(path,{method:'PUT',headers}),/正在/);checks++;h.approve();await job;check(h.requests.length===1,'Concurrent commands cannot reuse pending approval');
}
{
 const h=harness();h.production();const signed='https://upload.example.test/file?X-Amz-Signature=fixture';
 h.response(()=>new Response(JSON.stringify({presigned_url:signed}),{headers:{'content-type':'application/json'}}));
 const job=h.api.withProductionWrite({action:'Upload',targets:'video-1'},async()=>{await h.window.fetch(path+':upload',{method:'POST',headers,body:'{}'});await h.window.fetch(signed,{method:'PUT',body:'synthetic'});});h.approve();await job;
 check(h.requests.length===2&&!h.requests[1].headers.get('authorization'),'Signed production upload sends no API token to storage');
 await assert.rejects(h.window.fetch(signed.replace('fixture','other'),{method:'PUT',body:'synthetic'}));checks++;check(h.requests.length===2,'Unregistered signed destination is rejected');
 h.set('site_id','changed','s-site-id');await assert.rejects(h.window.fetch(signed,{method:'PUT',body:'synthetic'}));checks++;check(h.requests.length===2,'Old signed upload invalid after context change');
}
console.log(`Validated ${checks} production two-step confirmation, per-command lifetime, cancellation, expiry, context/Site/token isolation, redirect and signed-upload checks. Synthetic transport only.`);
