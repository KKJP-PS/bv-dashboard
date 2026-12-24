// Disposable Chrome context. Every external transport is blocked; no credentials.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.BV_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),passed=[],errors=[],unexpected=[];
const check=(value,label)=>{assert.ok(value,label);passed.push(label);};
const server=http.createServer((req,res)=>{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));if(!file.startsWith(root+path.sep))return res.writeHead(403).end();try{res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'application/octet-stream'});res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=process.env.BV_TEST_BASE_URL||'http://127.0.0.1:'+server.address().port+'/';const origin=new URL(base).origin;
 const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1050}});page.on('pageerror',error=>errors.push(String(error)));
  await page.route('**/*',route=>{if(new URL(route.request().url()).origin===origin)return route.continue();unexpected.push(route.request().url());return route.abort();});
  await page.goto(base);await page.getByRole('button',{name:'繁中',exact:true}).click();
  const handlers=['batchUpdateCpmTitlesFromTable','cpmVodUpdateTitle','importCpmTitleCsv','exportCpmVodCsv','cpmVodBatchPublish'];
  const existingHandlers=await page.evaluate(names=>Object.fromEntries(names.map(name=>[name,typeof window[name]==='function'?window[name].toString():null])),handlers);
  check(existingHandlers.batchUpdateCpmTitlesFromTable&&existingHandlers.importCpmTitleCsv,'Native sync and CSV import handlers exist');
  const source=fs.readFileSync(path.join(root,'index.html'),'utf8');
  await page.locator('[data-ux-sop="cpm/cpmvod"]').click();await page.locator('.cvg-guide').waitFor();
  check(await page.locator('#local-cpm-guide').evaluate(el=>el.open),'Home licensed-video SOP opens collapsible guide');
  check(await page.locator('.cvg-guide').count()===1,'Single guide instance');
  for(const [method,expected]of [['A',4],['B',4],['C',8]])check(await page.locator('.cvg-method[data-method="'+method+'"] .cvg-steps>li').count()===expected,'Complete method '+method+' steps');
  check((await page.locator('.cvg-method[data-method="A"]').innerText()).includes('建議優先嘗試')&&(await page.locator('.cvg-method[data-method="A"]').innerText()).includes('改用方法 C'),'Direct sync recommended with CSV fallback');
  check((await page.locator('.cvg-method[data-method="C"]').innerText()).includes('vod_name')&&(await page.locator('.cvg-method[data-method="C"]').innerText()).includes('以 CSV 更新授權影片標題'),'CSV column and actual Chinese button explained');
  check(await page.locator('.cvg-copy-diagram[role="img"]').count()===1&&await page.locator('.cvg-copy-diagram').getAttribute('aria-label'),'Accessible inline illustration');
  check(await page.locator('.cvg-csv-example th[scope="col"]').count()===5&&await page.locator('.cvg-csv-example th[scope="row"]').count()===2,'Before/after CSV has accessible headers');
  const rows=await page.locator('.cvg-csv-example tbody tr').evaluateAll(els=>els.map(el=>Array.from(el.querySelectorAll('td'),td=>td.textContent)));
  check(rows[0][0]===rows[1][0]&&rows[0][1]===rows[1][1]&&rows[0][3]===rows[1][3]&&rows[0][2]!==rows[1][2],'CSV illustration changes only cpm_title, preserves ID mapping');
  check(await page.locator('.cvg-csv-warning li').count()===4&&await page.locator('.cvg-checks>li').count()===3,'All CSV precautions and completion checks');
  check(await page.locator('#cvg-visibility>.cvg-steps>li').count()===4&&(await page.locator('#cvg-visibility').innerText()).includes('選取範圍及環境'),'All publication steps and risk warning');
  check(!(await page.locator('#local-cpm-guide-body').innerText()).includes('之後可在這裡加入'),'Illustrations replace obsolete placeholder');
  check(await page.locator('#ux-cpm-references a').count()===3,'Existing reference section preserved');
  const hash=await page.evaluate(()=>location.hash);await page.locator('.cvg-jump a').nth(2).click();check(await page.locator('#cvg-confirm').evaluate(el=>document.activeElement===el),'Chapter link moves keyboard focus');check(await page.evaluate(()=>location.hash)===hash,'Chapter navigation preserves application route');
  for(const language of ['zh','ja']){
   await page.getByRole('button',{name:language==='zh'?'繁中':'日本語',exact:true}).click();await page.waitForFunction(locale=>document.querySelector('.cvg-guide')?.dataset.locale===locale,language);
   check(await page.locator('#local-cpm-guide').evaluate(el=>el.open),language+' language change preserves guide disclosure');
   check((await page.locator('.cvg-guide').innerText()).includes(language==='zh'?'操作完成後的確認':'操作後の確認'),language+' localized completion section');
   for(const size of [{width:1440,height:1050},{width:1024,height:768},{width:768,height:600},{width:390,height:844}]){
    await page.setViewportSize(size);
    const fit=await page.locator('.cvg-guide').evaluate(el=>{const boxes=[el,...el.querySelectorAll('.cvg-intro,.cvg-method,.cvg-section,.cvg-names,.cvg-checks,.cvg-table-scroll,.cvg-jump')].map(node=>node.getBoundingClientRect());const rect=el.getBoundingClientRect();return boxes.every(box=>box.left>=rect.left-1&&box.right<=rect.right+1)&&rect.left>=0&&rect.right<=innerWidth+1;});
    check(fit,language+' guide cards fit '+size.width+'x'+size.height);
    check(await page.locator('.cvg-table-scroll').evaluate(el=>el.scrollWidth>=el.clientWidth&&getComputedStyle(el).overflowX==='auto'),language+' CSV scroll contained '+size.width);
   }
   await page.setViewportSize({width:1440,height:1050});
   if(!process.env.BV_TEST_BASE_URL){fs.mkdirSync(path.join(root,'output/playwright'),{recursive:true});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(root,'output/playwright/cpm-vod-guide-'+language+'-1440.png'),fullPage:false});await page.locator('.cvg-method-csv').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(root,'output/playwright/cpm-vod-guide-'+language+'-csv.png'),fullPage:false});}
   for(const tab of ['program','outline','quiz','cpmvod']){
    await page.locator('#tab-'+tab).click();await page.waitForFunction(value=>BVCpmUI.activeTab()===value,tab);
    if(tab==='cpmvod'){await page.locator('.cvg-guide').waitFor();check(await page.locator('.cvg-guide').count()===1,language+' guide restored on return');}
    else{await page.waitForFunction(()=>!document.querySelector('.cvg-guide[data-locale]'));check(await page.locator('.sop-module[data-sop-tab="'+tab+'"]').count()===1,language+' full '+tab+' SOP retained');}
   }
  }
  for(let i=0;i<6;i++){await page.evaluate(()=>showPage('home'));await page.locator('[data-ux-sop="cpm/cpmvod"]').click();await page.locator('.cvg-guide').waitFor();}
  check(await page.locator('.cvg-guide').count()===1&&await page.locator('.cvg-copy-diagram').count()===1,'Repeated SOP navigation never duplicates guide or illustration');
  const afterHandlers=await page.evaluate(names=>Object.fromEntries(names.map(name=>[name,typeof window[name]==='function'?window[name].toString():null])),handlers);check(JSON.stringify(existingHandlers)===JSON.stringify(afterHandlers),'Native CPM business handlers unchanged after guide interactions');
  check(source.includes('async function batchUpdateCpmTitlesFromTable()')&&source.includes('onchange="importCpmTitleCsv(event)"'),'Original sync/CSV input wiring retained');
  check(errors.length===0,'No uncaught browser errors');check(unexpected.length===0,'No external/API requests while using SOP');
  fs.mkdirSync(path.join(root,'output'),{recursive:true});fs.writeFileSync(path.join(root,'output/'+(process.env.BV_TEST_BASE_URL?'cpm-vod-guide-live-validation.json':'cpm-vod-guide-browser-validation.json')),JSON.stringify({checks:passed.length,passed,errors,unexpected,realApiRequests:0,realWrites:0},null,2)+'\n');
  console.log('Passed '+passed.length+' licensed-video guide browser checks. No real API requests or writes.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
