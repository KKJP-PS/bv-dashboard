/* Full-library completion workflows using existing guarded API helpers and payloads. */
(function(global){
  'use strict';
  const labels={
    zh:{title:'自動補齊影片內容',description:'檢查目前組織的全部影片，不限目前分頁或勾選。只補確認缺少的項目；已有、處理中與查詢失敗的項目不重做。',scan:'檢查／重新檢查全部影片',subtitle:'補齊缺少字幕',ai:'補齊摘要／Tag',translate:'翻譯缺少的語言',unknown:'尚未檢查；按鈕會先檢查再執行',scanning:'正在檢查全部影片',checked:'已檢查影片',missingSubs:'缺字幕',missingSummary:'缺摘要',missingTags:'缺 Tag',failed:'狀態不明／查詢失敗（跳過）',submitted:'本頁已送出工作（不重複送出）',none:'目前沒有可補齊項目',readNote:'QA 未確認寫入或 Production 時只能檢查，不能執行。生成為非同步；完成後可重新檢查，不自動續跑摘要或翻譯。',scope:'此次執行範圍：目前組織全部影片',defaultLang:'字幕生成語言依組織/API設定',translationTitle:'翻譯缺少的語言',source:'原始字幕語言',target:'翻譯目標語言',display:'翻譯字幕顯示名稱（選用）',translationNote:'按確認後檢查全部影片。只翻譯已有完成的原始字幕，且完全沒有目標語言字幕的影片；已翻譯、處理中或已有目標字幕的均不動。',confirm:'確認並檢查／翻譯',cancel:'取消',same:'原始與目標語言不能相同',eligible:'可翻譯影片',needCheck:'確認後會重新檢查全部影片',working:'處理中',submittedLog:'已送出',skip:'跳過：已有、處理中、狀態不明或無完成字幕',submitFailed:'送出失敗（未標記成功）',done:'檢查／送出結束，請查看日誌；送出不代表後端已完成',listFailed:'全部影片清單讀取失敗，沒有執行任何寫入',protected:'請先保存有效連線；QA 需批准寫入，Production 每次指令需雙重確認',noSelection:'請先選取影片',missingOnly:'單片與勾選批次也只補沒有任何字幕的影片',logTitle:'自動補齊執行日誌',scanPartial:'部分狀態無法確認；只處理已確認缺少的項目',scanEmpty:'全部影片已有字幕或沒有影片',scopeSelected:'此次執行：指定影片（不是全部影片）'},
    ja:{title:'不足コンテンツを自動補完',description:'現在の組織の全動画を確認します。表示ページ・選択に関係なく、確認できた不足だけを補完します。既存・処理中・取得失敗の項目は再実行しません。',scan:'全動画を確認／再確認',subtitle:'不足字幕を生成',ai:'不足の要約／Tag を生成',translate:'未翻訳の言語を翻訳',unknown:'未確認です。実行前に全動画を確認します',scanning:'全動画を確認中',checked:'確認済み動画',missingSubs:'字幕なし',missingSummary:'要約なし',missingTags:'Tag なし',failed:'状態不明／取得失敗（対象外）',submitted:'このページで送信済み（重複送信しません）',none:'現在、補完できる項目はありません',readNote:'QA 書き込み未承認または Production では確認のみ可能です。生成は非同期です。完了後に再確認でき、要約・翻訳を自動で続行しません。',scope:'今回の対象：現在の組織の全動画',defaultLang:'字幕の生成言語は組織・API設定を使用',translationTitle:'未翻訳の言語を翻訳',source:'元字幕の言語',target:'翻訳先の言語',display:'翻訳字幕の表示名（任意）',translationNote:'確認後に全動画を調べます。完成済みの元字幕があり、翻訳先の字幕が存在しない動画だけを翻訳します。翻訳済み・処理中・既存の翻訳先字幕は変更しません。',confirm:'確認して全動画を確認／翻訳',cancel:'キャンセル',same:'元字幕と翻訳先は別の言語を選択してください',eligible:'翻訳可能な動画',needCheck:'確認後に全動画を再確認します',working:'処理中',submittedLog:'送信済み',skip:'対象外：既存・処理中・状態不明・完成字幕なし',submitFailed:'送信失敗（成功扱いにはしません）',done:'確認・送信が終了しました。ログを確認してください。送信は生成完了を意味しません',listFailed:'全動画一覧の取得に失敗しました。書き込みは実行していません',protected:'有効な接続を保存してください。QA は書き込み承認、Production は操作ごとの二段階確認が必要です',noSelection:'動画を選択してください',missingOnly:'個別・選択の一括操作も、字幕が存在しない動画だけを補完します',logTitle:'自動補完の実行ログ',scanPartial:'確認できない状態があります。確認できた不足だけを処理します',scanEmpty:'全動画に字幕があるか、動画が存在しません',scopeSelected:'今回の対象：指定動画（全動画ではありません）'}
  };
  Object.assign(labels.zh,{unknown:'尚未完成全影片檢查；請先檢查再執行',background:'背景檢查中，可繼續瀏覽其他頁面',stop:'停止檢查',stopped:'檢查已停止；完整檢查後才能批次補齊',provisional:'暫定缺項（尚不可執行）',waitComplete:'等待全影片檢查完成',expired:'結果已過期或資料有變更；請重新檢查',contextStop:'目前正在背景檢查全部影片。停止檢查並切換連線？',limited:'服務繁忙，已降速檢查',ready:'完整檢查完成，可批次補齊',readNote:'背景檢查不會寫入，期間可瀏覽其他頁面。全部檢查完成後才開放批次補齊；結果保留 5 分鐘，寫入前重查候選。生成為非同步，不自動續跑摘要或翻譯。',translationNote:'使用同一連線下 5 分鐘內的完整檢查結果。只翻譯完成的來源字幕且完全沒有目標語言的影片；送出前再次確認，已有目標軌不覆寫。',confirm:'確認並翻譯缺少項目',needCheck:'先完成全影片檢查，再確認翻譯',done:'送出流程結束；請看日誌。重新檢查可確認後端最新狀態'});
  Object.assign(labels.ja,{unknown:'全動画の確認が未完了です。先に確認してください',background:'バックグラウンドで確認中。他のページを利用できます',stop:'確認を停止',stopped:'確認を停止しました。全動画を確認後に一括補完できます',provisional:'暫定の不足（まだ実行できません）',waitComplete:'全動画の確認完了を待っています',expired:'結果が古いか、データが変更されました。再確認してください',contextStop:'全動画をバックグラウンドで確認中です。確認を停止して接続を切り替えますか？',limited:'サービス混雑のため確認速度を下げています',ready:'全動画の確認が完了。一括補完できます',readNote:'確認は読み取り専用で、他のページも利用できます。全動画の確認後に一括補完を有効化します。結果は5分間利用でき、送信前に対象を再確認します。生成は非同期で、要約・翻訳を自動続行しません。',translationNote:'同じ接続の5分以内の全動画確認結果を使います。完成済みの元字幕があり、翻訳先字幕が存在しない動画だけを送信前に再確認して翻訳します。既存字幕は変更しません。',confirm:'確認して不足分を翻訳',needCheck:'全動画の確認後に翻訳を確定してください',done:'送信処理が終了しました。ログを確認してください。再確認でバックエンドの最新状態を確認できます'});
  const M=global.BVCompletionModel,$=id=>document.getElementById(id),lang=()=>currentLang==='ja'?'ja':'zh',L=key=>labels[lang()][key];
  Object.assign(I18N.zh,Object.fromEntries(Object.entries(labels.zh).map(([key,value])=>['completion_'+key,value])));Object.assign(I18N.ja,Object.fromEntries(Object.entries(labels.ja).map(([key,value])=>['completion_'+key,value])));
  let state=null,snapshot=null,requested=false,scheduled=false,booted=false,lastConfigured=false,lastQaConfirmed=false,opener=null,scanner=null,scanState={phase:'idle',done:0,total:0,records:[]},executing=false,expiryTimer=null,autoBlocked=false;
  const submitted=new Set();
  const busy=()=>!!state?.busy||executing,canWrite=()=>!!state?.configured&&(state.env==='prod'||state.env==='qa'&&state.qaConfirmed);
  const currentDefault=()=>BVPilot.config('lang')||'ja-JP';
  const key=(kind,id,extra='')=>kind+':'+id+':'+extra;
  function text(el,value){if(el&&el.textContent!==String(value))el.textContent=String(value);}
  function label(id,tag='span'){const el=document.createElement(tag);el.dataset.i18n='completion_'+id;el.textContent=L(id);return el;}
  function btn(id,message,action){const el=document.createElement('button');el.id=id;el.type='button';el.className='btn btn-secondary btn-sm';el.append(label(message));el.addEventListener('click',action);return el;}
  function log(message){const line=document.createElement('div');line.textContent=new Date().toLocaleTimeString()+' '+message;$('completion-log').append(line);$('completion-log-card').hidden=false;}
  function plan(source=$('completion-source')?.value||currentDefault(),target=$('completion-target')?.value||'en-US'){
    snapshot=scanner?.snapshot()||null;const result=M.plan(snapshot?.records||[],source,target);
    result.subtitles=result.subtitles.filter(record=>!submitted.has(key('sub',record.id)));
    result.summaries=result.summaries.filter(({record,track})=>!submitted.has(key('sum',record.id,track.id)));
    result.tags=result.tags.filter(record=>!submitted.has(key('tag',record.id)));
    result.translations=result.translations.filter(({record})=>!submitted.has(key('trans',record.id,M.language(target))));
    return result;
  }
  async function readSubs(id,read){return M.tracks(await (read?read('/bv/cms/v1/vods/'+id+'/subtitles'):bvGet('/bv/cms/v1/vods/'+id+'/subtitles')));}
  async function readSummary(id,track,read){const path='/bv/cms/v2alpha1/summaries:fetch',body={source_id:id,source_type:'SUMMARY_SOURCE_TYPE_VOD',vod:{subtitle_id:track.id}};return M.summary(await (read?read(path,body):bvPost(path,body)));}
  async function readTag(id,read){const path='/bv/cms/v1/auto-tagging?source.id='+encodeURIComponent(id)+'&source.type=AUTO_TAGGING_SOURCE_TYPE_VOD';return M.tag(await (read?read(path):bvGet(path)));}
  async function inspect(vod,read){
    const record={id:vod.id,name:vod.name||vod.id,subs:null,summaries:[],tag:'unknown'};
    try{record.subs=await readSubs(vod.id,read);}catch(error){if(error.name==='AbortError')throw error;return record;}
    for(const track of record.subs.filter(M.succeeded)){try{record.summaries.push({track,state:await readSummary(vod.id,track,read)});}catch(error){if(error.name==='AbortError')throw error;record.summaries.push({track,state:'unknown'});}}
    if(record.subs.some(M.succeeded))try{record.tag=await readTag(vod.id,read);}catch(error){if(error.name==='AbortError')throw error;}
    else record.tag='unavailable';
    return record;
  }
  function invalidate(reason='changed'){
    clearTimeout(expiryTimer);requested=false;autoBlocked=true;scanner?.invalidate(reason);snapshot=null;refresh();
  }
  async function scan(){
    if(busy()||!state?.configured)return false;
    requested=false;autoBlocked=false;const result=await scanner.start();snapshot=scanner.snapshot();
    clearTimeout(expiryTimer);if(snapshot)expiryTimer=setTimeout(refresh,scanner.TTL+20);
    refresh();return !!result;
  }
  function queueAutomaticScan(){
    if(autoBlocked||!requested||scheduled||busy()||scanner?.running()||!state?.configured||!$('page-vods').classList.contains('active'))return;
    scheduled=true;queueMicrotask(()=>{scheduled=false;if(!autoBlocked&&requested&&!busy()&&!scanner?.running()&&state?.configured&&$('page-vods').classList.contains('active'))void scan();});
  }
  async function sendSubtitle(record){
    if(submitted.has(key('sub',record.id)))return false;
    const subs=await readSubs(record.id);if(subs.length){record.subs=subs;return false;}
    const language=currentDefault(),display=({ 'ja-JP':'日本語','zh-TW':'繁體中文','en-US':'English','zh-CN':'简体中文','ko-KR':'한국어'})[language]||language;
    await bvPut('/bv/cms/v1/vods/'+record.id+'/subtitles',{stt_subtitles:[{track_no:'1',lang_code:language,display}],ai_translate_subtitles:[]});
    submitted.add(key('sub',record.id));return true;
  }
  async function sendSummary(record,track){
    if(submitted.has(key('sum',record.id,track.id)))return false;
    const subs=await readSubs(record.id);if(!subs.some(item=>item.id===track.id&&M.succeeded(item)))return false;
    if(await readSummary(record.id,track)!=='missing')return false;
    await bvPost('/bv/cms/v2alpha1/summaries:generate',{source_id:record.id,source_type:'SUMMARY_SOURCE_TYPE_VOD',setting:{content_type:sumType(),format:sumFmt(),length:sumLen()},vod:{subtitle_id:track.id}});
    submitted.add(key('sum',record.id,track.id));return true;
  }
  async function sendTag(record){
    if(submitted.has(key('tag',record.id)))return false;
    const track=(await readSubs(record.id)).find(M.succeeded);if(!track||await readTag(record.id)!=='missing')return false;
    await bvPost('/bv/cms/v1/auto-tagging',{source:{id:record.id,type:'AUTO_TAGGING_SOURCE_TYPE_VOD'},subtitle_id:track.id,content_type:'AUTO_TAGGING_CONTENT_TYPE_TAGS',content_topics:[],language:'ja',panel_display:true,seek_bar_display:true});
    submitted.add(key('tag',record.id));return true;
  }
  async function sendTranslation(record,source,target,display){
    if(submitted.has(key('trans',record.id,M.language(target))))return false;
    const track=M.translation({subs:await readSubs(record.id)},source,target);if(!track)return false;
    await bvPost('/bv/cms/v1/vods/'+record.id+'/subtitles/'+track.id+':translate',{settings:[{source_lang_code:track.lang_code,target_lang_code:target,display:display||({'en-US':'English','ja-JP':'日本語','zh-TW':'繁體中文','zh-CN':'简体中文','ko-KR':'한국어'})[target]||target}]});
    submitted.add(key('trans',record.id,M.language(target)));return true;
  }
  async function execute(kind,videos=null,options=null){
    if(busy()||!canWrite()){global.toast(L('protected'),'info');return false;}
    if(scanner.running()){global.toast(L('waitComplete'),'info');return false;}
    snapshot=scanner.snapshot();if(!videos&&!snapshot){global.toast(L('expired'),'info');return false;}
    requested=false;autoBlocked=true;
    const source=options?.source,target=options?.target,display=options?.display;
    if(kind==='translate'&&M.language(source)===M.language(target)){global.toast(L('same'),'info');return false;}
    executing=true;
    try{return await global.BVLocalOperations.run(async()=>{
      log((videos?L('scopeSelected'):L('scope'))+' · Org '+BVPilot.config('org_id')+' · '+(state.env==='qa'?'QA':'Production'));
      let candidates;
      if(videos){const records=[];for(const vod of videos)records.push(await inspect(vod));candidates={subtitles:M.plan(records).subtitles.filter(record=>!submitted.has(key('sub',record.id)))};}
      const active=candidates||plan(source,target),tasks=kind==='subtitle'?active.subtitles.map(record=>({record,run:()=>sendSubtitle(record)})):kind==='ai'?[...active.summaries.map(({record,track})=>({record,run:()=>sendSummary(record,track)})),...active.tags.map(record=>({record,run:()=>sendTag(record)}))]:active.translations.map(({record})=>({record,run:()=>sendTranslation(record,source,target,display)}));
      if(!tasks.length)log(L('none'));
      for(let index=0;index<tasks.length;index++){
        const task=tasks[index];text($('completion-progress'),L('working')+' '+(index+1)+' / '+tasks.length);
        try{log((await task.run()?L('submittedLog'):L('skip'))+' · '+task.record.name+' · '+task.record.id);}
        catch{log(L('submitFailed')+' · '+task.record.name+' · '+task.record.id);}
      }
      log(L('done'));return true;
    },{write:true,scope:{action:(kind==='subtitle'?L('missingSubs'):kind==='ai'?L('missingSummary')+' / '+L('missingTags'):L('translate')),targets:(videos||snapshot?.records||[]).length+' video(s): '+(videos||snapshot?.records||[]).slice(0,100).map(record=>record.id).join(', ')+(options?' · '+options.source+' → '+options.target:'')}});}catch(error){global.toast(error.message,'error');return false;}finally{executing=false;refresh();}
  }
  function rowBlocked(id){if(submitted.has(key('sub',id)))return true;const record=snapshot?.records.find(record=>record.id===id);if(record)return !record.subs||record.subs.length>0;const detail=vodsData.find(v=>v.id===id)?._detail;return Array.isArray(detail?.subs)&&detail.subs.length>0;}
  function refresh(){
    if(!booted)return;const result=plan(),ready=!!state?.configured,locked=busy(),scanning=scanner?.running(),complete=!!snapshot;
    $('completion-scan').disabled=locked||!ready||scanning;
    $('completion-stop').disabled=!scanning;
    $('completion-subtitle').disabled=locked||scanning||!canWrite()||!complete||!result.subtitles.length;
    $('completion-ai').disabled=locked||scanning||!canWrite()||!complete||!result.summaries.length&&!result.tags.length;
    $('completion-translate').disabled=locked||!ready;
    const interim=M.plan(scanState.records||[],currentDefault(),'en-US');
    const status=scanning?L('background')+' · '+scanState.done+' / '+(scanState.total||'…')+' · '+L('provisional')+'：'+L('missingSubs')+' '+interim.subtitles.length+' · '+L('missingSummary')+' '+interim.summaries.length+' · '+L('missingTags')+' '+interim.tags.length:
      complete?L('checked')+' '+snapshot.total+' · '+L('missingSubs')+' '+result.subtitles.length+' · '+L('missingSummary')+' '+result.summaries.length+' · '+L('missingTags')+' '+result.tags.length+' · '+L('failed')+' '+result.unknown+' · '+new Date(snapshot.checkedAt).toLocaleTimeString():
      scanState.phase==='stopped'?L('stopped'):scanState.phase==='complete'?L('expired'):scanState.phase==='failed'?L('listFailed'):L('unknown');
    text($('completion-status'),status);
    text($('completion-subtitle-note'),L('defaultLang')+'：'+currentDefault()+' · '+(complete&&!result.subtitles.length?L('scanEmpty'):L('missingOnly')));
    text($('completion-pending'),submitted.size?L('submitted')+' '+submitted.size:'');
    if(!locked)text($('completion-progress'),scanning?(scanState.limited?L('limited'):L('waitComplete')):result.unknown?L('scanPartial'):'');
    for(const btn of document.querySelectorAll('[data-media-row-generate]'))btn.disabled=locked||scanning||!canWrite()||rowBlocked(btn.dataset.mediaRowGenerate);
    if($('media-generate-selected'))$('media-generate-selected').disabled=locked||scanning||!canWrite()||!selectedVodIds.size||[...selectedVodIds].every(rowBlocked);
    for(const id of ['completion-source','completion-target','completion-display','completion-cancel'])$(id).disabled=locked;
    const same=M.language($('completion-source').value)===M.language($('completion-target').value);$('completion-confirm').disabled=locked||scanning||!canWrite()||same||!complete||!result.translations.length;
    text($('completion-translation-status'),same?L('same'):scanning?L('waitComplete'):complete?L('eligible')+' '+result.translations.length+' · '+L('failed')+' '+result.unknown:L('needCheck'));
    $('completion-background').hidden=!(scanning||complete||scanState.phase==='stopped'||scanState.phase==='failed');
    text($('completion-background-status'),scanning?L('background')+' · '+scanState.done+' / '+(scanState.total||'…'):complete?L('ready')+' · '+snapshot.total:scanState.phase==='complete'?L('expired'):scanState.phase==='failed'?L('listFailed'):L('stopped'));
    $('completion-background-stop').hidden=!scanning;
  }
  function openTranslation(){if(busy())return;opener=$('completion-translate');$('completion-source').value=currentDefault();$('completion-dialog').hidden=false;refresh();$('completion-source').focus();}
  function closeTranslation(){if(busy())return;$('completion-dialog').hidden=true;opener?.focus();}
  function boot(){
    const card=document.createElement('section');card.id='completion-workflows';card.className='completion-workflows';card.append(label('title','h3'),label('description','p'));
    const actions=document.createElement('div');actions.className='completion-actions';actions.append(btn('completion-subtitle','subtitle',()=>void execute('subtitle')),btn('completion-ai','ai',()=>void execute('ai')),btn('completion-translate','translate',openTranslation),btn('completion-scan','scan',()=>void scan()),btn('completion-stop','stop',()=>invalidate('stopped')));card.append(actions);
    for(const id of ['completion-status','completion-subtitle-note','completion-pending','completion-progress']){const p=document.createElement('p');p.id=id;card.append(p);}card.append(label('readNote','p'));
    $('media-generation').before(card);
    const logCard=document.createElement('section');logCard.id='completion-log-card';logCard.className='card';logCard.hidden=true;logCard.append(label('logTitle','h3'));const output=document.createElement('div');output.id='completion-log';output.className='log-box';logCard.append(output);$('page-vods').append(logCard);
    const dialog=document.createElement('div');dialog.id='completion-dialog';dialog.className='completion-dialog';dialog.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','completion-dialog-title');
    const form=document.createElement('form');form.className='card';const title=label('translationTitle','h3');title.id='completion-dialog-title';form.append(title,label('translationNote','p'));
    const languages=[['ja-JP','日本語'],['en-US','English'],['zh-TW','繁體中文'],['zh-CN','简体中文'],['ko-KR','한국어']];
    for(const [id,keyName,initial]of [['completion-source','source',currentDefault()],['completion-target','target','en-US']]){const group=document.createElement('div');group.className='form-group';const textLabel=label(keyName,'label');textLabel.htmlFor=id;const select=document.createElement('select');select.id=id;for(const [value,name]of languages){const option=document.createElement('option');option.value=value;option.textContent=name;select.append(option);}select.value=initial;select.addEventListener('change',refresh);group.append(textLabel,select);form.append(group);}
    const group=document.createElement('div');group.className='form-group';const displayLabel=label('display','label');displayLabel.htmlFor='completion-display';const input=document.createElement('input');input.id='completion-display';input.maxLength=100;group.append(displayLabel,input);form.append(group);const preview=document.createElement('p');preview.id='completion-translation-status';form.append(preview);
    const buttons=document.createElement('div');buttons.className='btn-row';const confirm=btn('completion-confirm','confirm',()=>{});confirm.type='submit';buttons.append(confirm,btn('completion-cancel','cancel',closeTranslation));form.append(buttons);dialog.append(form);document.body.append(dialog);
    form.addEventListener('submit',async event=>{event.preventDefault();const options={source:$('completion-source').value,target:$('completion-target').value,display:$('completion-display').value.trim()};if(await execute('translate',null,options))closeTranslation();});
    dialog.addEventListener('click',event=>{if(event.target===dialog)closeTranslation();});
    document.addEventListener('keydown',event=>{if(dialog.hidden)return;if(event.key==='Escape'){event.preventDefault();closeTranslation();}if(event.key==='Tab'){const controls=[...form.querySelectorAll('select,input,button')].filter(el=>!el.disabled);const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}});
    const banner=document.createElement('aside');banner.id='completion-background';banner.className='completion-background';banner.hidden=true;const progress=document.createElement('span');progress.id='completion-background-status';progress.setAttribute('role','status');progress.setAttribute('aria-live','polite');banner.append(progress,btn('completion-background-stop','stop',()=>invalidate('stopped')));$('local-target-context').after(banner);
    scanner=global.BVCompletionScanner.create({capture:()=>({profileId:state?.profileId,baseUrl:BVPilot.config('base_url'),orgId:BVPilot.config('org_id'),siteId:BVPilot.config('site_id'),lang:currentDefault(),token:BVPilot.config('token')}),foreground:()=>!!state?.busy,inspect,onChange:value=>{scanState=value;if(value.phase==='failed')log(L('listFailed'));refresh();}});
    const nativeLoad=global.loadVods;global.loadVods=function(...args){if(!autoBlocked&&!scanner.running()&&!scanner.snapshot())requested=true;return nativeLoad.apply(this,args);};
    const nativeBatch=global.updateBatchBar;global.updateBatchBar=function(...args){const result=nativeBatch.apply(this,args);refresh();return result;};
    booted=true;global.applyLang();refresh();
    global.addEventListener('bv:state',event=>{
      state=event.detail;
      if(!state.configured&&lastConfigured)invalidate('context');
      lastConfigured=state.configured;lastQaConfirmed=state.qaConfirmed;refresh();queueAutomaticScan();
    });
    global.addEventListener('bv:page',event=>{if(!autoBlocked&&event.detail.page==='vods'&&!scanner.snapshot()&&!scanner.running())requested=true;refresh();queueAutomaticScan();});
    global.addEventListener('bv:context',()=>{invalidate('context');autoBlocked=false;submitted.clear();dialog.hidden=true;$('completion-log').replaceChildren();logCard.hidden=true;refresh();});
    global.addEventListener('bv:api-write',()=>{if(!executing)invalidate('changed');});
    global.addEventListener('pagehide',()=>invalidate('context'));
    const observer=new MutationObserver(refresh);observer.observe($('vod-tbody'),{childList:true,subtree:true});const locale=new MutationObserver(refresh);locale.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    global.dispatchEvent(new Event('bv:media-ready'));if($('page-vods').classList.contains('active')){requested=true;queueAutomaticScan();}
  }
  Object.defineProperty(global,'BVCompletionUI',{value:Object.freeze({
    scan,stop:()=>invalidate('stopped'),invalidate:()=>invalidate('changed'),
    beforeContextChange:()=>{if(scanner?.running()&&!global.confirm(L('contextStop')))return false;invalidate('context');return true;},
    beforeMutation:()=>{if(!executing)invalidate('changed');},
    connectionEdited:()=>{if(!executing)invalidate('context');},
    run:execute,rowBlocked,generateSelected:videos=>execute('subtitle',videos),
    row:(id)=>execute('subtitle',[vodsData.find(v=>v.id===id)||{id,name:id}]),
    selection:()=>{const videos=vodsData.filter(v=>selectedVodIds.has(v.id));if(!videos.length){global.toast(L('noSelection'),'info');return false;}return execute('subtitle',videos);},
    selectionBlocked:ids=>scanner?.running()||ids.length>0&&ids.every(rowBlocked),
    snapshot:()=>{snapshot=scanner?.snapshot();if(!snapshot)return null;const result=plan();return {total:snapshot.total,subtitles:result.subtitles.length,summaries:result.summaries.length,tags:result.tags.length,unknown:result.unknown};},
    status:()=>scanner?.status()||{phase:'idle'}
  }),writable:false});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window);
