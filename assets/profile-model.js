/* Local-only, non-secret connection profiles. This is not an SSO account store. */
(function(global,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else global.BVLocalProfiles=api;})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const STORE_KEY='bv_local_profiles_v1';
  const PROD_URL='https://api.one.blendvision.com';
  const QA_URL='https://api.one-qa.blendvision.io';
  const LEGACY_QA_URL='https://api.one-qa.kkstream.io';
  const fields=['id','name','env','baseUrl','orgId','siteId','subtitleLang'];
  function secretLike(value){return /(?:glpat-[A-Za-z0-9_.-]{12,}|eyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,})/.test(String(value));}
  function safeBase(value){try{const u=new URL(String(value||'').trim());if(u.username||u.password||u.search||u.hash)return '';return u.href.replace(/\/+$/,'');}catch{return '';}}
  function sanitize(profile){
    if(!profile||typeof profile!=='object')return null;
    const safe={};for(const key of fields){const value=String(profile[key]??'');safe[key]=secretLike(value)?'':value.slice(0,key==='baseUrl'?500:200);}
    if(!safe.id||!['qa','prod'].includes(safe.env))return null;
    safe.name=safe.name.trim()||(safe.env==='qa'?'QA':'Production');
    safe.baseUrl=safeBase(safe.baseUrl);
    // Migrate only the retired root endpoint, never a custom URL or Production profile.
    if(safe.env==='qa'&&safe.baseUrl===LEGACY_QA_URL)safe.baseUrl=QA_URL;
    safe.orgId=safe.orgId.trim();safe.siteId=safe.siteId.trim();
    safe.subtitleLang=safe.subtitleLang||'ja-JP';return safe;
  }
  function defaults(){return{version:1,activeId:'default-qa',qaId:'default-qa',prodId:'default-prod',profiles:[
    {id:'default-qa',name:'QA',env:'qa',baseUrl:QA_URL,orgId:'',siteId:'',subtitleLang:'ja-JP'},
    {id:'default-prod',name:'Production',env:'prod',baseUrl:PROD_URL,orgId:'',siteId:'',subtitleLang:'ja-JP'}]};}
  function normalize(value){
    if(!value||!Array.isArray(value.profiles))return defaults();
    const seen=new Set();const profiles=value.profiles.map(sanitize).filter(p=>p&&!seen.has(p.id)&&seen.add(p.id));
    if(!profiles.length)return defaults();
    const activeId=profiles.some(p=>p.id===value.activeId)?value.activeId:profiles[0].id;
    const qaId=profiles.some(p=>p.id===value.qaId&&p.env==='qa')?value.qaId:profiles.find(p=>p.id===activeId&&p.env==='qa')?.id||profiles.find(p=>p.env==='qa')?.id||'';
    const prodId=profiles.some(p=>p.id===value.prodId&&p.env==='prod')?value.prodId:profiles.find(p=>p.env==='prod')?.id||'';
    return{version:1,activeId,qaId,prodId,profiles};
  }
  function read(storage){try{return normalize(JSON.parse(storage.getItem(STORE_KEY)||'null'));}catch{return defaults();}}
  function write(storage,value){const safe=normalize(value);storage.setItem(STORE_KEY,JSON.stringify(safe));return safe;}
  function valid(profile){
    try{const u=new URL(profile.baseUrl);if(u.protocol!=='https:'||u.username||u.password||u.port||u.search||u.hash)return false;
      if(profile.env==='prod')return u.origin===PROD_URL;
      return u.origin===QA_URL||(u.hostname.endsWith('.blendvision.com')&&/(^|[.-])qa([.-]|$)/i.test(u.hostname)&&!/(^|[.-])(prod|production)([.-]|$)/i.test(u.hostname));
    }catch{return false;}
  }
  function capture(profile,values){return sanitize({...profile,baseUrl:values.baseUrl,orgId:values.orgId,siteId:values.siteId,subtitleLang:values.subtitleLang});}
  return Object.freeze({STORE_KEY,PROD_URL,QA_URL,secretLike,sanitize,defaults,normalize,read,write,valid,capture});
});
