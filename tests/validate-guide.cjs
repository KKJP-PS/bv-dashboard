const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('user-guide.html','utf8'),ui=fs.readFileSync('assets/local-ui.js','utf8'),source=fs.readFileSync('index.html','utf8');
for(const id of ['start','writes','videos','cpm','troubleshooting','ja'])assert.ok(html.includes('id="'+id+'"'));
for(const phrase of ['Org 名','FAQ','Outline','同名','Blob URL','開發者','CPM Site ID','10 分鐘','5 分鐘','模擬','日本語','已開始的 ZIP','兩個環境都可操作'])assert.ok(html.includes(phrase),phrase);
for(const phrase of ["local_profile_name:'Org 名'",'local_profile_name_help','不會自動讀取或驗證組織名','開發者','「Site」','Production 每次寫入需雙重確認'])assert.ok(ui.includes(phrase),phrase);
assert.ok(source.includes('href="user-guide.html"')&&source.includes('id="local-org-name-help"'));
assert.doesNotMatch(html,/<script\b|(?:src|href)=["']https?:\/\//i);
for(const match of html.matchAll(/<img src="([^"]+)"/g))assert.ok(fs.existsSync(match[1]),match[1]);
console.log('Validated bilingual FAQ, six topic sections, local synthetic screenshot, One field guidance and no guide scripts/external requests.');
