const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),local=fs.readFileSync(path.join(root,'assets/local-ui.js'),'utf8'),cpm=fs.readFileSync(path.join(root,'assets/cpm-ui.js'),'utf8'),css=fs.readFileSync(path.join(root,'assets/cpm-ui.css'),'utf8');let checks=0;
const check=(condition,message)=>{assert.ok(condition,message);checks++;};
new vm.Script(cpm);checks++;
for(const tab of ['quiz','program','outline','cpmvod']){check(html.includes('id="tab-'+tab+'"'),'Top tab missing: '+tab);check(html.includes('id="local-cpm-nav-'+tab+'"'),'Sidebar child missing: '+tab);check(html.includes("showPage('cpm/"+tab+"')"),'Sidebar route missing: '+tab);}
for(const id of ['local-cpm-heading','local-cpm-description','local-cpm-status','local-cpm-workflow','local-cpm-guide'])check(html.includes('id="'+id+'"'),'CPM overview control missing: '+id);
check(local.includes('/^cpm\\/(quiz|program|outline|cpmvod)$/'),'Child routes do not resolve in the local router');
check(local.includes("'cpm/'+(global.BVCpmUI?.activeTab()"),'Top and child route cannot preserve active tab');
check(local.includes("new CustomEvent('bv:state'"),'Operation state is not published to CPM controls');
check(local.includes("needsCpmSite"),'CPM API actions are not protected against missing Site ID');
check(cpm.includes("global.switchTab=function"),'Original tab switch has no presentation adapter');
check(cpm.includes("nativeSwitch(value)"),'Adapter does not retain original tab visibility behavior');
check(cpm.includes("btn.setAttribute('role','tab')")&&cpm.includes("'ArrowRight','ArrowLeft','Home','End'"),'Top tabs lack keyboard semantics');
check(css.includes('#cpm-tab-quiz[data-mode=ai]')&&css.includes('#cpm-tab-quiz[data-mode=csv]'),'AI and CSV flows are not separated');
for(const id of ['local-cpm-media','local-cpm-certificates','local-cpm-delete-programs','local-cpm-delete-vods'])check(cpm.includes("'"+id+"'"),'Optional/risk group missing: '+id);
check(cpm.includes("quiz_id")&&cpm.includes('既存問題を置き換え')&&cpm.includes('追加'),'CSV replacement and AI append are not differentiated');
for(const title of ['AI自動テスト生成','カリキュラム管理','カテゴリー（階層設定）','CPM管理'])check(cpm.includes(title),'Requested Japanese label missing: '+title);
check(!/\bfetch\s*\(/.test(cpm),'CPM presentation adapter introduces a new network call');
const labels=vm.runInNewContext('('+cpm.slice(cpm.indexOf('const labels=')+13,cpm.indexOf(';\n  Object.assign(I18N.zh'))+')');
for(const key of Object.keys(labels.zh))check(typeof labels.ja[key]==='string'&&labels.ja[key].length>0,'Japanese CPM translation missing: '+key);
const body=html.split('<script>\n// ════ i18n')[0],ids=[...body.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);check(new Set(ids).size===ids.length,'Duplicate static UI IDs');
check(cpm.includes('function restoreIdleLabels()')&&cpm.includes('if(state?.busy)return;'),'Idle label restoration must preserve native progress text');
check(cpm.includes("lang()==='ja'?'操作手順':'操作步驟'"),'Workflow accessible name must match the selected language');
check(cpm.includes("'local-cpm-delete-programs','local-cpm-delete-vods']")&&cpm.includes('$(id).open=false'),'Context changes must close optional and destructive flows');
const mapping=cpm.match(/const idleLabels=({[\s\S]*?});/)[1],idle=vm.runInNewContext('('+mapping+')');
for(const [id,key]of Object.entries(idle)){check(html.includes('id="'+id+'"'),'Idle control ID is missing: '+id);check(new RegExp("\\b"+key+":").test(html)||Object.hasOwn(labels.zh,key),'Idle translation key is missing: '+key);}
console.log(`Validated ${checks} CPM navigation, workflows, Japanese labels and presentation-isolation checks. No API calls.`);
