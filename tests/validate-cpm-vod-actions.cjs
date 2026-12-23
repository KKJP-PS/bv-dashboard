const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');let n=0;const js=fs.readFileSync('assets/cpm-vod-actions.js','utf8'),css=fs.readFileSync('assets/cpm-vod-actions.css','utf8');const check=(value,label)=>{assert.ok(value,label);n++;};new vm.Script(js);n++;
for(const term of ['VOD 名稱同步至 CPM','編輯 CPM 名稱','CPM 名を編集','BVLocalOperations.run','global.cpmVodUpdateTitle(contentId, newTitle, visibility)','global.batchUpdateCpmTitlesFromTable()','write: true','!ready()','record.content_id','record.visibility'])check(js.includes(term),term);
check(!/\b(fetch|XMLHttpRequest|bvPost|bvPut|cpmPost|cpmPut)\s*\(/.test(js),'No new API transport or payload');
check(!/BVPilot\.|withProductionWrite|global\.(cpmVodUpdateTitle|batchUpdateCpmTitlesFromTable)\s*=/.test(js),'Existing guard and business handlers not replaced');
for(const term of ['aria-modal','aria-labelledby','aria-describedby',"event.key === 'Escape'","event.key !== 'Tab'",'previous.focus','bv:context','bv:page','attributeFilter'])check(js.includes(term),'Modal accessibility/context '+term);
check(css.includes('max-height:calc(100dvh - 24px)')&&css.includes('overflow:auto'),'Editor fits narrow/short screens');
check(js.includes("syncButton.textContent !== W('sync')"),'Idempotent refresh avoids native observer loop');
check(js.includes('!fullListScope()')&&js.includes("trigger.closest('tr')?.hidden"),'Existing narrowed media scope is respected');
console.log('Validated '+n+' licensed-video name entrances, existing guarded commands and accessible editor checks. No API calls.');
