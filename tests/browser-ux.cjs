// Use only disposable browser sessions and isolated synthetic API transport.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.BV_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),passed=[];const check=(value,label)=>{assert.ok(value,label);passed.push(label);};
const server=http.createServer((req,res)=>{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));if(!file.startsWith(root+path.sep))return res.writeHead(403).end();try{const type=file.endsWith('.html')?'text/html':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.png')?'image/png':'text/plain';res.writeHead(200,{'Content-Type':type});res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=process.env.BV_TEST_BASE_URL||'http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1050}});const errors=[],unexpected=[],requests=[],ids=['ux-empty','ux-complete'];let emptySubs=[];
  page.on('pageerror',error=>errors.push(error.message));page.on('dialog',dialog=>dialog.dismiss());
  await page.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url());if(u.origin===new URL(base).origin)return route.continue();
   if(!['api.one-qa.blendvision.io','api.one.blendvision.com'].includes(u.hostname)){unexpected.push(u.hostname);return route.abort();}
   let body={};try{body=JSON.parse(req.postData()||'{}');}catch{}requests.push({method:req.method(),path:u.pathname,body});let data={};
   if(u.pathname==='/bv/cms/v1/vods')data={vods:ids.map(id=>({id,name:'Fixture '+id,status:'VOD_STATUS_READY'})),pagination:{total_items:2}};
   else if(u.pathname.endsWith('/subtitles')){const id=u.pathname.split('/')[5];if(req.method()==='PUT'){emptySubs=[{id:'generated-ja',lang_code:'ja-JP',status:'SUBTITLE_STATUS_PROCESSING'}];}else data={subtitles:id==='ux-empty'?emptySubs:[{id:'completed-ja',lang_code:'ja-JP',display:'日本語',status:'SUBTITLE_STATUS_SUCCEED'}]};}
   else if(u.pathname.endsWith('summaries:fetch'))data={summary:{literal_content:'Existing synthetic summary'}};
   else if(u.pathname.endsWith('auto-tagging'))data={auto_tagging:{status:'NOT_STARTED'}};
   else if(u.pathname.includes('/contents'))data={contents:[],pagination:{total_items:0}};
   else if(u.pathname.includes('/profiles/'))data={profile:{id:u.pathname.split('/').pop(),name:'Fixture profile'}};
   else if(u.pathname.includes('/library/'))data={file:{metadata:{}}};
   else if(u.pathname.includes('/vods/'))data={vod:{id:u.pathname.split('/').pop(),source:{library:{video:{id:'fixture-library-id'}}}}};
   await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
  });
  const idle=()=>page.waitForFunction(()=>!document.getElementById('local-operation-status').textContent);
  const writes=()=>requests.filter(r=>!['GET','HEAD','OPTIONS'].includes(r.method)&&!r.path.endsWith(':fetch')&&!r.path.endsWith(':download'));
  const uiSnapshot=()=>page.evaluate(()=>({checks:Object.fromEntries(['b-subtitle','b-translate','b-summary','b-force-summary','b-tag','b-cpm'].map(id=>[id,document.getElementById(id).checked])),values:Object.fromEntries(['b-trans-lang','b-trans-display','media-generation-mode'].map(id=>[id,document.getElementById(id).value]))}));
  await page.goto(base);await page.evaluate(()=>localStorage.clear());await page.reload();await page.getByRole('button',{name:'繁中',exact:true}).click();
  await page.evaluate(()=>showPage('home'));check(await page.locator('#ux-home-about').count()===1&&await page.locator('#ux-home-sops').count()===1,'Home has exactly one introduction and one SOP section');
  check(await page.locator('[data-ux-sop]').count()===5,'Home contains five SOP entry points, not five detailed manuals');
  check((await page.locator('#ux-home-about').innerText()).includes('BlendVision AiM')&&(await page.locator('#ux-home-about').innerText()).includes('Encoding Profile'),'Home explains One VOD upload, CPM relationship and AiM');
  for(const selector of ['.local-stats','.local-work-cards','.local-checklist','.local-release-card'])check(await page.locator('#page-home '+selector).count()===1,'Preserved home content '+selector);
  check(await page.locator('#page-home [data-ux-guide-part]').count()===0,'Detailed VOD SOP is not duplicated on home');
  const beforeSops=requests.length;
  for(const route of ['vods','cpm/cpmvod','cpm/program','cpm/outline','cpm/quiz']){
   await page.evaluate(()=>showPage('home'));await page.locator('[data-ux-sop="'+route+'"]').click();
   if(route==='vods'){
    check(await page.locator('#page-vods').evaluate(el=>el.classList.contains('active'))&&await page.locator('#ux-vod-guide-dialog').isVisible(),'VOD SOP routes to list and opens floating guide');
    check(await page.locator('#ux-guide-close').evaluate(el=>document.activeElement===el),'VOD guide opens with close-button focus');
    await page.keyboard.press('Shift+Tab');check(await page.locator('#ux-vod-guide-dialog a').evaluate(el=>document.activeElement===el),'Guide focus wraps to last link');
    await page.keyboard.press('Escape');check(await page.locator('#ux-vod-guide-dialog').isHidden(),'Escape closes VOD SOP');
   }else{
    const tab=route.split('/')[1];check(await page.evaluate(()=>BVCpmUI.activeTab())===tab&&await page.locator('#local-cpm-guide').evaluate(el=>el.open),'CPM SOP routes and opens original guide: '+tab);
    if(tab==='quiz')check(await page.locator('#local-quiz-mode-ai').getAttribute('aria-pressed')==='true','Quiz SOP explicitly selects existing AI mode');
   }
  }
  check(requests.length===beforeSops&&writes().length===0,'Unconfigured SOP navigation never calls API or writes');
  const refUrls=['https://drive.google.com/drive/folders/1fG8sFYWkuNnjSpH8EJhkRSAKtIf9R2is','https://drive.google.com/drive/folders/1-s93DEYrBWjhzcjgBG7RFiAGnA10JR8P','https://drive.google.com/drive/folders/1w6MGDIlKzycdjcd7n3ZCPCG6sNTf316O'];
  for(const language of ['zh','ja']){
   await page.getByRole('button',{name:language==='ja'?'日本語':'繁中',exact:true}).click();
   for(const tab of ['cpmvod','program','outline','quiz']){
    await page.evaluate(route=>showPage(route),'cpm/'+tab);await page.locator('#local-cpm-guide>summary').click();
    const open=await page.locator('#local-cpm-guide').evaluate(el=>el.open);if(!open)await page.locator('#local-cpm-guide>summary').click();
    check(await page.locator('#ux-cpm-references').count()===1&&await page.locator('#ux-cpm-references a').count()===3,language+' references persist once on '+tab);
    for(const [i,link]of (await page.locator('#ux-cpm-references a').all()).entries())check(await link.getAttribute('href')===refUrls[i]&&await link.getAttribute('target')==='_blank'&&(await link.getAttribute('rel')).includes('noopener'),language+' exact safe reference '+i+' on '+tab);
    check(tab==='cpmvod'?await page.locator('.cvg-guide').count()===1:await page.locator('#local-cpm-guide-body ol').count()===1,language+' appropriate CPM guide preserved on '+tab);
   }
  }
  await page.getByRole('button',{name:'繁中',exact:true}).click();await page.evaluate(()=>showPage('settings'));
  for(const [id,value]of [['local-profile-name','UX Test Org'],['s-org-id','ux-fixture-org'],['s-site-id','ux-fixture-site'],['s-token','ux-synthetic-token']])await page.locator('#'+id).fill(value);
  await page.locator('#local-save-profile-name').click();await page.locator('#pilot-qa-confirm').check();await page.locator('#local-save-profile-name').click();
  await page.evaluate(()=>showPage('home'));await page.locator('[data-ux-sop="vods"]').click();check(await page.locator('#ux-vod-guide-dialog').isVisible(),'Configured VOD SOP opens guide even when initial reads start');await page.locator('#ux-guide-close').click();
  await idle();await page.waitForFunction(()=>BVCompletionUI.status().phase==='complete');
  for(const id of ids)await page.locator('.vod-cb[value="'+id+'"]').check();
  const expectedOrder=['batch-selected-label','media-generate-selected','media-video-ai','ux-batch-run','ux-batch-encoding','b-cpm','ux-batch-cancel','media-video-delete'];
  check(JSON.stringify(await page.locator('.ux-batch-toolbar').evaluate(el=>[...el.children].map(child=>child.id||child.querySelector('#b-cpm')?.id)))===JSON.stringify(expectedOrder),'Batch order matches selected status + subtitles → AI → run → Encoding → CPM → clear → delete');
  check((await page.locator('#batch-selected-label').innerText()).includes('2'),'Selected count remains left status');
  check(await page.locator('#ux-batch-encoding').getAttribute('title')==='Encoding Profile を変更して再エンコード','Batch Encoding tooltip exact');
  check(await page.locator('#vrow-ux-complete button[onclick^="openReencodeModal"]').getAttribute('title')==='Encoding Profile を変更して再エンコード','Per-video Encoding tooltip exact');
  await page.locator('#media-video-ai>summary').click();
  const controls=['b-summary','b-force-summary','b-tag'];for(const id of controls)check(await page.locator('#'+id).count()===1,'Original AI Checkbox retained '+id);
  await page.locator('#b-summary').uncheck();await page.locator('#b-tag').uncheck();await page.locator('#b-force-summary').check();
  check(await page.locator('#b-force-lang-wrap').isVisible(),'Force summary still expands original language choices');
  await page.locator('#b-force-summary').uncheck();check(await page.locator('#b-force-lang-wrap').isHidden(),'Force summary hides language choices when off');
  await page.locator('#b-tag').check();await page.evaluate(()=>{document.getElementById('b-trans-lang').value='en-US';document.getElementById('b-trans-display').value='Fixture display';});
  const beforeLabels=await uiSnapshot();const beforeGuide=writes().length;
  const pageHeight=await page.evaluate(()=>document.documentElement.scrollHeight);const heading=await page.locator('.ux-vod-heading').boundingBox();
  await page.locator('#ux-vod-guide').click();
  check(await page.evaluate(()=>document.documentElement.scrollHeight)===pageHeight,'Opening guide does not increase list/page height');
  check(await page.locator('#ux-vod-guide-dialog [data-ux-guide-part]').count()===3,'VOD guide has exactly A/B/C sections');
  const guideText=await page.locator('#ux-vod-guide-dialog').innerText();check(guideText.includes('不會自動執行所有功能')&&guideText.includes('字幕是後續多數 AI')&&guideText.includes('全部影片'),'Guide explains selection-only run, subtitle prerequisite and full-library distinction');
  check(await page.locator('.ux-guide-icon').count()>=15,'Guide uses compact operation icons alongside explanations');
  await page.locator('#ux-guide-close').click();check(await page.locator('#ux-vod-guide').evaluate(el=>document.activeElement===el),'Guide closes back to its initiating button');
  check(JSON.stringify(await uiSnapshot())===JSON.stringify(beforeLabels)&&writes().length===beforeGuide,'Guide navigation preserves Checkbox/settings and sends no write');
  await page.locator('#media-video-ai>summary').click();
  const geometry=await page.locator('.ux-batch-toolbar').evaluate(el=>[...el.children].map(child=>({id:child.id||'b-cpm',x:child.getBoundingClientRect().x,y:child.getBoundingClientRect().y,w:child.getBoundingClientRect().width})));
  check(geometry.every(item=>Math.abs(item.y-geometry[0].y)<16),'Chinese desktop batch controls fit one row');
  for(const language of ['zh','ja']){
   await page.getByRole('button',{name:language==='ja'?'日本語':'繁中',exact:true}).click();
   check(JSON.stringify(await uiSnapshot())===JSON.stringify(beforeLabels),language+' language change retains all processing choices');
   for(const size of [{width:320,height:650},{width:390,height:360},{width:768,height:900},{width:1440,height:1000}]){
    await page.setViewportSize(size);check(await page.evaluate(()=>document.documentElement.scrollWidth)<=size.width+1,language+' page has no horizontal overflow '+size.width);
    const inside=await page.locator('.ux-batch-toolbar').evaluate(el=>{const rect=el.getBoundingClientRect();return [...el.children].every(c=>{const r=c.getBoundingClientRect();return r.x>=rect.x-1&&r.right<=rect.right+1;});});check(inside,language+' all batch controls fit toolbar '+size.width);
    await page.locator('#ux-vod-guide').click();const rect=await page.locator('.ux-guide-panel').boundingBox();check(rect.x>=0&&rect.x+rect.width<=size.width+1&&rect.y>=0&&rect.y+rect.height<=size.height+1,language+' modal fits '+size.width+'x'+size.height);
    await page.keyboard.press('Escape');
   }
  }
  await page.setViewportSize({width:1440,height:1050});await page.getByRole('button',{name:'繁中',exact:true}).click();
  const beforeModal=await uiSnapshot();await page.locator('#ux-batch-encoding').click();check(await page.locator('#reencode-modal').isVisible(),'Reordered Encoding opens original modal');
  const opts=await page.locator('#reencode-profile option').allTextContents();check(opts.length===4&&opts.some(s=>s.includes('Default'))&&opts.some(s=>s.includes('H.264-720P-ONLY-30fps'))&&opts.some(s=>s.includes('HMN-720p-480p-360p-noDRM'))&&opts.some(s=>s.toLowerCase().includes('custom')||s.includes('自訂')||s.includes('手動')),'All three preset sets and Custom profile remain');
  await page.locator('#reencode-profile').selectOption('custom');check(await page.locator('#reencode-custom-wrap').isVisible(),'Custom Profile ID field unchanged');check(await page.locator('#reencode-submit').isDisabled(),'Encoding cannot run before original validation');await page.locator('#reencode-close').click();check(JSON.stringify(await uiSnapshot())===JSON.stringify(beforeModal),'Encoding modal does not change AI or subtitle choices');
  await page.locator('#media-video-delete>summary').click();check(await page.locator('#media-video-delete button[onclick="deleteSelectedVods()"] ').isVisible(),'Separate danger disclosure contains original delete handler');check((await page.locator('#media-video-delete').innerText()).includes('原始影片'),'Danger note retained');await page.locator('#media-video-delete>summary').click();
  const beforeRun=writes().length;await page.locator('#ux-batch-run').click();await idle();
  const runWrites=writes().slice(beforeRun);check(runWrites.length===1&&runWrites[0].path==='/bv/cms/v1/auto-tagging'&&runWrites[0].body.source.id==='ux-complete','Run executes only checked Tag on selected completed-subtitle video');
  check(runWrites[0].body.subtitle_id==='completed-ja'&&runWrites[0].body.panel_display===true&&runWrites[0].body.seek_bar_display===true,'Original Tag payload unchanged');
  check(!runWrites.some(r=>r.path.includes('summaries:generate')||r.path.includes('subtitles')||r.path.includes('reencode')||r.path.includes('/cpm/')),'Run does not automatically trigger unchecked summary/subtitle/Encoding/CPM');
  await page.locator('.vod-cb[value="ux-complete"]').uncheck();await page.locator('.vod-cb[value="ux-empty"]').check();await page.locator('.vod-cb[value="ux-complete"]').check();
  const beforeSub=writes().length;await page.locator('#media-generate-selected').click();await idle();check(writes().slice(beforeSub).filter(r=>r.method==='PUT'&&r.path==='/bv/cms/v1/vods/ux-empty/subtitles').length===1,'Standalone batch subtitle button still invokes only missing subtitle');
  check(!writes().slice(beforeSub).some(r=>r.path.includes('auto-tagging')),'Standalone subtitles not merged into selected AI workflow');
  await page.locator('.vod-cb[value="ux-complete"]').check();const beforeClear=writes().length;await page.locator('#ux-batch-cancel').click();check(await page.locator('.vod-cb:checked').count()===0,'Cancel clears selection using original handler');check(writes().length===beforeClear,'Cancel selection never deletes or writes');
  await page.evaluate(()=>showPage('home'));check(await page.locator('#ux-home-about').count()===1&&await page.locator('#ux-home-sops').count()===1,'Repeated navigation never duplicates home sections');
  fs.mkdirSync(path.join(root,'output'),{recursive:true});if(!process.env.BV_TEST_BASE_URL){await page.screenshot({path:path.join(root,'output/ux-home-zh-1440.png'),fullPage:true});await page.evaluate(()=>showPage('vods'));await idle();await page.locator('.vod-cb[value="ux-complete"]').check();await page.screenshot({path:path.join(root,'output/ux-toolbar-zh-1440.png'),fullPage:true});await page.locator('#ux-vod-guide').click();await page.screenshot({path:path.join(root,'output/ux-guide-zh-1440.png'),fullPage:false});}
  check(errors.length===0,'No uncaught browser errors');check(unexpected.length===0,'No unexpected external requests; Drive links not fetched');
  fs.writeFileSync(path.join(root,'output/'+(process.env.BV_TEST_BASE_URL?'ux-live-browser-validation.json':'ux-browser-validation.json')),JSON.stringify({checks:passed.length,passed,errors,unexpected,syntheticWrites:writes(),realApiRequests:0},null,2)+'\n');
  console.log('Passed '+passed.length+' UX browser checks: five SOP entries, unchanged processing controls/payloads, modal accessibility, references, responsive toolbar and standalone generation. All external APIs mocked.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
