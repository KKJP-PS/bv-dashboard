const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');let n=0;
const js=fs.readFileSync('assets/cpm-vod-guide.js','utf8'),css=fs.readFileSync('assets/cpm-vod-guide.css','utf8'),html=fs.readFileSync('index.html','utf8');
function check(v,label){assert.ok(v,label);n++;}
new vm.Script(js);n++;
for(const term of ['Content Provider Management','UUID','VOD 名稱同步至 CPM','方法 A：直接同步','方法 B：單筆修改','方法 C：CSV 批次改名','cpm_title','vod_name','⬆ CSV で title 上書き','Excel 或 Google Sheets','建議保留原始 CSV 作為備份','避免重複送出相同請求','① 同步 VOD 與 CPM 影片名稱','② 批次上架／下架','③ 操作完成後的確認','Production 每次操作的雙重確認保持不變','ライセンス動画','同じリクエストを重複送信せず'])check(js.includes(term),'Requested bilingual prose '+term);
check(js.includes("global.BVCpmUI?.activeTab() !== 'cpmvod'"),'Only licensed-video SOP is replaced');
check(js.includes('body.firstElementChild.dataset.locale === language'),'Idempotent render avoids observer loop');
check(js.includes('observe(body, {childList: true})')&&js.includes("attributeFilter: ['lang']"),'Native tab/locale changes trigger latest guidance');
check(!/\b(fetch|XMLHttpRequest|bvPost|bvPut|bvGet|cpmPost|cpmPut|confirm|batchUpdateCpmTitlesFromTable|importCpmTitleCsv)\s*\(/.test(js),'Guide never invokes APIs or business handlers');
check(!/\.checked\s*=|\.value\s*=|BVPilot\.|withProductionWrite/.test(js),'Safety and processing controls never changed');
for(const feature of ['createElementNS','cvg-copy-diagram','cvg-name-example','cvg-csv-example','sample-content-01','cvg-title-cell','cvg-checks','cvg-jump'])check(js.includes(feature),'Illustration/accessibility '+feature);
check(js.includes("th.scope = 'col'")&&js.includes("th.scope = 'row'")&&js.includes("svg.setAttribute('aria-label', label)"),'Accessible table and diagram');
check(css.includes('overflow-x:auto')&&css.includes('@media(max-width:760px)')&&css.includes('grid-template-columns:1fr'),'Narrow screens and contained table scroll');
check(html.includes('src="assets/cpm-vod-guide.js')&&html.includes('href="assets/cpm-vod-guide.css'),'Guide assets loaded locally');
check(!js.includes('之後可在這裡加入')&&!js.includes('目前先保留文字說明'),'No illustration placeholder in new guide');
console.log('Validated '+n+' licensed-video SOP content, illustrations, responsive/accessibility and UI-only safety checks. No API calls.');
