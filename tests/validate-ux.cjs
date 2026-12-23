const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const js=fs.readFileSync('assets/navigation-ui.js','utf8'),css=fs.readFileSync('assets/navigation-ui.css','utf8'),html=fs.readFileSync('index.html','utf8');let n=0;
function check(v,label){assert.ok(v,label);n++;}
new (require('node:vm').Script)(js);n++;
for(const id of ['ux-home-about','ux-home-sops','ux-vod-guide','ux-vod-guide-dialog','ux-cpm-references'])check(js.includes(id),id);
for(const route of ['vods','cpm/cpmvod','cpm/program','cpm/outline','cpm/quiz'])check(js.includes("'"+route+"'"),route);
check(js.includes('global.showPage(route)')&&js.includes("global.BVCpmUI?.activeTab()!==tab"),'SOP uses existing guarded route and checks actual navigation');
check(js.includes("$('local-quiz-mode-ai')?.click()"),'Quiz SOP opens existing AI mode');
check(js.includes('guide.open=true'),'CPM SOP retains existing collapsible guide');
check(js.includes('for(const el of [selected,batch,ai,run,encoding,cpm,cancel,danger])bar.append(el)'),'Exact same-node batch order');
check(!/\.checked\s*=|\.value\s*=|\b(?:fetch|bvPost|bvPut|bvGet|cpmPost|cpmPut)\s*\(/.test(js),'UI module never changes checkbox value or API transport');
check(!js.includes('global.confirm=')&&!js.includes('BVPilot.')&&!js.includes('withProductionWrite'),'No safety mechanism replacement');
check(js.includes("dialog.setAttribute('role','dialog')")&&js.includes("dialog.setAttribute('aria-modal','true')"),'Accessible modal');
check(js.includes("event.key==='Escape'")&&js.includes("event.key==='Tab'")&&js.includes('previous.focus'),'Cancellation, focus trap and focus return');
check(css.includes('.ux-guide-dialog[hidden]')&&css.includes('position:fixed')&&css.includes('max-height:calc(100dvh - 24px)'),'Guide overlays, scrolls and fits short screens');
check(css.includes('.ux-batch-danger')&&css.includes('border-left:2px'),'Danger operation visually separated');
check(css.includes('flex-wrap:wrap')&&css.includes('@media(max-width:760px)'),'Responsive toolbar');
check(js.includes('Encoding Profile を変更して再エンコード'),'Requested tooltip');
for(const id of ['partA','partB','partC','batchRun','subtitleBase','autoScope','autoComplete'])check(js.includes(id),'Guide content '+id);
for(const url of ['https://drive.google.com/drive/folders/1fG8sFYWkuNnjSpH8EJhkRSAKtIf9R2is','https://drive.google.com/drive/folders/1-s93DEYrBWjhzcjgBG7RFiAGnA10JR8P','https://drive.google.com/drive/folders/1w6MGDIlKzycdjcd7n3ZCPCG6sNTf316O'])check(js.includes(url),'Requested reference link');
check(js.includes("link.target='_blank';link.rel='noopener noreferrer'"),'References open new tab with opener protection');
check(js.includes('refsSection')&&js.includes("$('local-cpm-guide').append(refsSection)"),'References appended outside existing rebuilt SOP body');
check(html.includes('src="assets/navigation-ui.js')&&html.includes('href="assets/navigation-ui.css'),'New UI assets referenced');
const record=JSON.parse(fs.readFileSync('release-source.json'));for(const [file,expected]of Object.entries(record.uiUxProtectedHashes)){check(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')===expected,'Unchanged API/safety/runtime: '+file);}
console.log('Validated '+n+' UI-only home, SOP, modal, batch ordering, references and unchanged safety/API runtime checks. No API calls.');
