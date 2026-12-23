const assert=require('node:assert/strict'),fs=require('node:fs');
const M=require('../assets/profile-model.js');let checks=0;
const verify=(value,message)=>{assert.ok(value,message);checks++;};
const qa=M.defaults().profiles[0],prod=M.defaults().profiles[1];
verify(M.QA_URL==='https://api.one-qa.blendvision.io'&&qa.baseUrl===M.QA_URL,'Default QA uses the confirmed endpoint');
for(const baseUrl of ['https://api.one-qa.kkstream.io','https://api.one-qa.kkstream.io/',' https://api.one-qa.kkstream.io/// ']){
  const profile=M.sanitize({...qa,id:'saved-qa',name:'Saved organization',baseUrl,orgId:'saved-org',siteId:'saved-site',subtitleLang:'en-US',token:'synthetic-ignored-secret'});
  verify(profile.baseUrl===M.QA_URL,'Exact retired QA endpoint migrates');
  verify(profile.id==='saved-qa'&&profile.name==='Saved organization'&&profile.orgId==='saved-org'&&profile.siteId==='saved-site'&&profile.subtitleLang==='en-US','Non-secret profile identity survives migration');
  verify(!Object.hasOwn(profile,'token'),'Migration never retains token fields');
}
for(const baseUrl of ['https://qa-api.one.blendvision.com','https://api.one-qa.kkstream.io/custom','https://api.one-qa.kkstream.io.evil.example'])verify(M.sanitize({...qa,baseUrl}).baseUrl===baseUrl,'Custom or look-alike endpoints are never silently changed');
verify(M.sanitize({...prod,baseUrl:'https://api.one-qa.kkstream.io'}).baseUrl==='https://api.one-qa.kkstream.io','Production profiles never migrate to QA');
verify(!M.valid({...qa,baseUrl:'https://api.one-qa.kkstream.io'}),'Retired QA host cannot be used directly');
for(const baseUrl of ['http://api.one-qa.blendvision.io','https://api.one-qa.blendvision.io:8443','https://api.one-qa.blendvision.io.evil.example','https://api.one-qa.blendvision.io?token=synthetic','https://user:pass@api.one-qa.blendvision.io'])verify(!M.valid({...qa,baseUrl}),'Unsafe endpoint is rejected');
const stored={version:1,activeId:'saved-qa',qaId:'saved-qa',prodId:'default-prod',profiles:[{...qa,id:'saved-qa',baseUrl:'https://api.one-qa.kkstream.io',orgId:'saved-org'},prod]};
const storage={value:JSON.stringify(stored),getItem(){return this.value;},setItem(key,value){this.value=value;}};
const loaded=M.read(storage);verify(loaded.activeId==='saved-qa'&&loaded.qaId==='saved-qa'&&loaded.prodId==='default-prod','Active and remembered profile IDs survive migration');M.write(storage,loaded);
verify(!storage.value.includes('api.one-qa.kkstream.io')&&JSON.parse(storage.value).profiles[1].baseUrl===M.PROD_URL,'Persisted migration does not affect Production');
const ui=fs.readFileSync(require.resolve('../assets/local-ui.js'),'utf8');
verify(!ui.includes('憑證名稱不符')&&!ui.includes('事前リクエストを確認済み'),'Network hints do not claim a TLS or CORS diagnosis');
verify(ui.includes('persist();applyProfile();'),'Migrated profile settings persist on startup');
console.log(`Validated ${checks} confirmed-endpoint defaults, precise migration and unsafe-host checks. No API calls.`);
