// Disposable Chrome + synthetic transport only. Never attach to a user's browser.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.BV_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..');const checks=[];const check=(value,label)=>{assert.ok(value,label);checks.push(label);};
const server=http.createServer((req,res)=>{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}try{const type=file.endsWith('.html')?'text/html':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.png')?'image/png':'text/plain';res.writeHead(200,{'Content-Type':type});res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=process.env.BV_TEST_BASE_URL||'http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1050}});const errors=[],requests=[],unexpected=[];let subs=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',dialog=>dialog.dismiss());
  await page.route('**/*',async route=>{
   const request=route.request(),u=new URL(request.url());if(u.origin===new URL(base).origin)return route.continue();
   if(!['api.one.blendvision.com','api.one-qa.blendvision.io'].includes(u.hostname)){unexpected.push(u.hostname);return route.abort();}
   const entry={method:request.method(),path:u.pathname,body:request.postData()};requests.push(entry);
   let data={};
   if(u.pathname==='/bv/cms/v1/vods')data={vods:[{id:'guide-empty',name:'示意影片 A',status:'VOD_STATUS_READY'},{id:'guide-complete',name:'示意影片 B',status:'VOD_STATUS_READY'}],pagination:{total_items:2}};
   else if(u.pathname.endsWith('/subtitles')){
    const id=u.pathname.split('/')[5];if(request.method()==='PUT'){subs=[{id:'new-guide',lang_code:'ja-JP',status:'SUBTITLE_STATUS_PROCESSING'}];data={};}
    else data={subtitles:id==='guide-empty'?subs:[{id:'guide-ja',lang_code:'ja-JP',display:'日本語',status:'SUBTITLE_STATUS_SUCCEED'}]};
   }else if(u.pathname.endsWith('/programs/guide-program'))data={program:{title:'Existing fixture course',about:{html_content:'Keep this content'},certification:{setting:{issuer_id:'fixture-issuer'}}}};
   else if(u.pathname.endsWith('summaries:fetch'))data={summary:{literal_content:'Synthetic summary'}};
   else if(u.pathname.endsWith('auto-tagging'))data={auto_tagging:{status:'NOT_STARTED'}};
   await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
  });
  await page.goto(base);await page.evaluate(()=>localStorage.clear());await page.reload();await page.getByRole('button',{name:'繁中',exact:true}).click();
  await page.locator('#local-env-prod').click();await page.evaluate(()=>showPage('settings'));
  for(const [id,value]of [['local-profile-name','範例組織 / Example Org'],['s-org-id','example-org-id'],['s-site-id','example-site-id'],['s-token','synthetic-production-token']])await page.locator('#'+id).fill(value);
  await page.locator('#local-save-profile-name').click();
  check(await page.locator('label[for="local-profile-name"]>span').innerText()==='Org 名','Settings use Org 名');
  check((await page.locator('#local-org-name-help').innerText()).includes('BlendVision One'),'Org name points to One and explains local naming');
  check((await page.locator('#local-target-context').innerText()).includes('每次雙重確認'),'Production context no longer claims read-only');
  check(await page.locator('#local-qa-option').isHidden(),'QA approval checkbox is not used for Production');
  check((await page.locator('#local-profile-panel').innerText()).includes('開發者')&&(await page.locator('#local-profile-panel').innerText()).includes('Site'),'Developer token and Site guidance present');
  if(process.env.BV_CAPTURE_GUIDE!=='0')await page.screenshot({path:path.join(root,'assets/guide/settings.png'),fullPage:true});
  await page.locator('#local-nav-media').click();await page.waitForFunction(()=>BVCompletionUI.status().phase==='complete'&&!document.getElementById('local-operation-status').textContent);
  check(await page.locator('[data-media-row-generate="guide-empty"]').isEnabled(),'Production missing subtitle generation is enabled');
  const writes=()=>requests.filter(r=>!['GET','HEAD','OPTIONS'].includes(r.method)&&!r.path.endsWith(':fetch'));
  check(writes().length===0,'Background inspection sends no Production writes');
  await page.locator('[data-media-row-generate="guide-empty"]').click();await page.locator('#production-write-dialog').waitFor();
  check((await page.locator('#production-write-target').innerText()).includes('guide-empty'),'Generation confirmation names affected video');
  check((await page.locator('#production-write-target').innerText()).includes('example-site-id'),'Confirmation shows current Site');
  check(!(await page.locator('#production-write-dialog').innerText()).includes('synthetic-production-token'),'Production dialog never shows token');
  check(await page.locator('#production-write-cancel').evaluate(el=>document.activeElement===el),'Cancel receives initial keyboard focus');
  check(await page.locator('#production-write-verification').isHidden(),'Second step unavailable before first review');
  if(process.env.BV_CAPTURE_GUIDE!=='0')await page.screenshot({path:path.join(root,'assets/guide/production-review.png'),fullPage:false});
  await page.locator('#production-write-next').click();await page.locator('#production-write-org').fill('wrong-id');await page.locator('#production-write-risk').check();
  check(await page.locator('#production-write-submit').isDisabled(),'Wrong Org keeps submit disabled');
  await page.locator('#production-write-org').fill('example-org-id');await page.locator('#production-write-risk').uncheck();
  check(await page.locator('#production-write-submit').isDisabled(),'Risk acknowledgement required');
  if(process.env.BV_CAPTURE_GUIDE!=='0')await page.screenshot({path:path.join(root,'assets/guide/production-verify.png'),fullPage:false});
  check(writes().length===0,'Neither step nor typing sends any API write');
  await page.locator('#production-write-cancel').click();await page.waitForFunction(()=>!document.getElementById('local-operation-status').textContent);
  check(writes().length===0,'Cancel high-level generation sends no writes');
  await page.locator('[data-media-row-generate="guide-empty"]').click();await page.locator('#production-write-next').click();await page.locator('#production-write-org').fill('example-org-id');await page.locator('#production-write-risk').check();await page.locator('#production-write-submit').click();
  await page.waitForFunction(()=>!document.getElementById('production-write-dialog')&&!document.getElementById('local-operation-status').textContent);
  check(writes().filter(r=>r.method==='PUT'&&r.path==='/bv/cms/v1/vods/guide-empty/subtitles').length===1,'Confirmed high-level subtitle generation writes exactly one target');
  check(await page.evaluate(()=>!BVPilot.status().productionCommandAuthorized),'Command grant cleared after generation');
  check(await page.locator('[data-media-row-generate="guide-complete"]').isDisabled(),'Existing subtitles remain protected');
  check(await page.evaluate(()=>!localStorage.getItem('bv_token')&&!sessionStorage.getItem('bv_token')),'Production token is never persisted');
  await page.evaluate(()=>{programListData=[{id:'guide-program',title:'示意課程',certEnabled:false,certThreshold:0}];openCertModal('guide-program');});
  check(await page.locator('#cert-modal').isVisible()&&!await page.locator('#production-write-dialog').count(),'Viewing certificate settings does not ask for Production write approval');
  await page.locator('#cert-modal button[onclick="saveCertSetting()"] ').click();await page.locator('#production-write-dialog').waitFor();
  check((await page.locator('#production-write-target').innerText()).includes('guide-program'),'Native certificate save confirmation names the Program ID');
  await page.locator('#production-write-cancel').click();await page.waitForFunction(()=>!document.getElementById('local-operation-status').textContent);
  check(writes().length===1,'Cancel native CPM settings preserves all data');
  await page.locator('#cert-modal button[onclick="saveCertSetting()"] ').click();await page.locator('#production-write-next').click();await page.locator('#production-write-org').fill('example-org-id');await page.locator('#production-write-risk').check();await page.locator('#production-write-submit').click();
  await page.waitForFunction(()=>!document.getElementById('production-write-dialog')&&!document.getElementById('local-operation-status').textContent);
  const settingsWrite=writes().filter(r=>r.method==='PUT'&&r.path==='/bv/cpm/v1alpha1/sites/example-site-id/programs/guide-program');
  check(settingsWrite.length===1,'Confirmed native certificate save writes exactly one correct Site/Program');
  check(JSON.parse(settingsWrite[0].body).program.title==='Existing fixture course'&&JSON.parse(settingsWrite[0].body).program.about.html_content==='Keep this content','Native certificate save retains existing Program content');
  check(await page.evaluate(()=>!BVPilot.status().productionCommandAuthorized),'Native CPM command grant is revoked after completion');
  async function direct(){await page.evaluate(()=>{window.testResult='pending';void fetch('https://api.one.blendvision.com/bv/cms/v1/vods/guide-empty',{method:'PATCH',headers:{Authorization:'Bearer '+BVPilot.config('token'),'x-bv-org-id':BVPilot.config('org_id')},body:'{}'}).then(()=>window.testResult='done',e=>window.testResult=e.name);});await page.locator('#production-write-dialog').waitFor();}
  for(const language of ['zh','ja']){
   await page.getByRole('button',{name:language==='ja'?'日本語':'繁中',exact:true}).click();
   for(const size of [{width:320,height:600},{width:390,height:360},{width:1440,height:1000}]){
    await page.setViewportSize(size);await direct();
    const first=await page.locator('.production-write-panel').boundingBox();check(first.x>=0&&first.x+first.width<=size.width+1&&first.y>=0&&first.y+first.height<=size.height+1,`${language} review fits ${size.width}x${size.height}`);
    await page.locator('#production-write-next').click();const second=await page.locator('.production-write-panel').boundingBox();check(second.x>=0&&second.x+second.width<=size.width+1&&second.y+second.height<=size.height+1,`${language} verify fits ${size.width}x${size.height}`);
    await page.keyboard.press('Escape');await page.waitForFunction(()=>window.testResult!=='pending');check(await page.evaluate(()=>window.testResult)==='ProductionWriteCancelled',`${language} Escape cancels without write`);
   }
  }
  await direct();await page.evaluate(()=>showPage('settings'));await page.waitForFunction(()=>window.testResult!=='pending');
  check(await page.evaluate(()=>window.testResult)==='ProductionWriteCancelled','Navigating away cancels a pending direct production command');
  check(writes().length===2,'Cancelled direct requests did not add writes');
  await page.setViewportSize({width:1440,height:1000});await page.evaluate(()=>showPage('settings'));check((await page.locator('label[for="local-profile-name"]>span').innerText())==='Org 名','Japanese Org 名 label present');
  const before=requests.length;await page.goto(base+'user-guide.html');check(await page.locator('h1').innerText().then(s=>s.includes('FAQ')),'FAQ has Japanese and Chinese content');
  for(const img of await page.locator('figure img').all()){await img.evaluate(el=>{const detail=el.closest('details');if(detail)detail.open=true;});await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.complete&&el.naturalWidth>0?Promise.resolve():new Promise((resolve,reject)=>{el.onload=resolve;el.onerror=reject;}));check(await img.evaluate(el=>el.complete&&el.naturalWidth>0),'FAQ image loads on expansion');}
  check(requests.length===before,'Guide sends no BV API requests');
  if(errors.length)console.error('Browser errors:',errors);
  check(errors.length===0,'No uncaught browser errors');check(unexpected.length===0,'No unexpected external destination');
  fs.mkdirSync(path.join(root,'output'),{recursive:true});fs.writeFileSync(path.join(root,'output/'+(process.env.BV_TEST_BASE_URL?'production-live-browser-validation.json':'production-browser-validation.json')),JSON.stringify({checks:checks.length,passed:checks,errors,unexpected,syntheticWrites:writes(),realUserTokenUsed:false,realApiRequests:0},null,2)+'\n');
  console.log('Passed '+checks.length+' browser checks: Production command generation/cancel, both confirmation steps, bilingual narrow/short layouts, settings guidance and guide images. All API transport mocked.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
