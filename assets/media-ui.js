/* Unified video list. Native transport, generation, CSV and upload algorithms are retained. */
(function(global){
  'use strict';
  const labels={
    zh:{local_go_vods:'開啟影片一覽',nav_media:'影片一覽',media_home_desc:'在同一份影片清單管理字幕、AI 處理與檔案上傳。',media_vods_desc:'點擊單片按鈕生成字幕，或勾選影片批次執行；字幕上傳與影片管理都在這一頁。',media_generate:'生成字幕',media_generate_translate:'生成與翻譯字幕',media_translate:'翻譯已完成字幕',media_mode:'字幕處理方式',media_settings:'字幕生成設定',media_mode_note:'單片與批次按鈕依這裡的設定執行。生成語言使用個人設定；翻譯目標另外選擇。',media_async_note:'字幕生成為非同步工作。若新字幕尚未完成，這次翻譯僅處理已有的完成字幕；請查看日誌，待生成完成後可選「翻譯已完成字幕」再執行。',media_batch_prefix:'批次',media_translation_name:'翻譯字幕顯示名稱（選用）',media_target_language:'翻譯目標語言',media_batch_upload:'批次上傳字幕',media_upload_candidates:'字幕檔案比對範圍',media_upload_selected:'目前勾選影片',media_upload_loaded:'目前清單已載入影片',media_upload_all:'全部影片',media_load_all:'載入全部影片供比對',media_upload_note:'先選擇語言與檔案，再檢查檔名比對；不會在選檔時直接上傳。分頁清單只包含已載入影片，需要跨頁比對時請按「載入全部影片供比對」。',media_discard_files:'改變字幕比對範圍會清除尚未上傳的檔案與預覽。要繼續嗎？',media_close_upload:'收合上傳區',media_count:'部影片',media_zip_all:'全影片字幕 ZIP',media_zip_note:'此操作會下載全部影片字幕，不限於目前勾選或分頁。',media_ai:'AI 處理：摘要／標籤',media_danger:'刪除影片',media_danger_note:'會刪除原始影片，不是只刪除字幕或 CPM 授權內容。',media_no_selection:'請先勾選要處理的影片。',media_no_videos:'請先載入影片清單。',media_busy:'操作進行中，請稍候。',media_protected:'請先儲存有效連線。QA 需批准寫入；Production 每次指令需雙重確認。',media_source:'來源影片',media_cpm:'查看 CPM 授權內容',media_cpm_scope:'目前顯示此來源影片的 CPM 授權內容',media_cpm_note:'按「載入」查詢目前環境；這裡只篩選顯示，不會建立或更新授權。',media_clear_cpm:'顯示所有授權影片',media_source_note:'來源影片 ID',media_cpm_scope_csv:'全量 CSV 匯出／標題匯入在來源範圍內停用，請先顯示所有授權影片。'},
    ja:{local_go_vods:'動画一覧を開く',nav_media:'動画一覧',media_home_desc:'1つの動画一覧で字幕・AI 処理・ファイルアップロードを管理。',media_vods_desc:'動画ごとのボタン、または選択後の一括操作で字幕を生成します。字幕アップロードも同じページで行えます。',media_generate:'字幕を生成',media_generate_translate:'字幕生成・翻訳',media_translate:'生成済み字幕を翻訳',media_mode:'字幕の処理方法',media_settings:'字幕生成の設定',media_mode_note:'個別・一括ボタンはこの設定を使用します。生成言語は個人設定、翻訳先は別途選択します。',media_async_note:'字幕生成は非同期処理です。新しい字幕が未完了の場合、今回の翻訳は既存の完成済み字幕のみを対象とします。ログを確認し、生成完了後に「生成済み字幕を翻訳」で再実行できます。',media_batch_prefix:'一括',media_translation_name:'翻訳字幕の表示名（任意）',media_target_language:'翻訳先の言語',media_batch_upload:'字幕を一括アップロード',media_upload_candidates:'字幕ファイルの照合対象',media_upload_selected:'現在の選択動画',media_upload_loaded:'一覧の読み込み済み動画',media_upload_all:'すべての動画',media_load_all:'照合用に全動画を読み込む',media_upload_note:'言語・ファイルを選び、ファイル名の照合結果を確認してください。ファイル選択だけではアップロードしません。別ページの動画も照合する場合は「照合用に全動画を読み込む」を使用します。',media_discard_files:'照合対象の変更で未アップロードのファイルとプレビューをクリアします。続行しますか？',media_close_upload:'アップロード欄を閉じる',media_count:'件の動画',media_zip_all:'全動画の字幕 ZIP',media_zip_note:'現在の選択・ページに関係なく、全動画の字幕をダウンロードします。',media_ai:'AI 処理：要約・タグ',media_danger:'動画を削除',media_danger_note:'元動画を削除します。字幕や CPM ライセンスだけの削除ではありません。',media_no_selection:'処理する動画を選択してください。',media_no_videos:'先に動画一覧を読み込んでください。',media_busy:'処理中です。完了までお待ちください。',media_protected:'有効な接続を保存してください。QA は書き込み承認、Production は操作ごとの二段階確認が必要です。',media_source:'元動画',media_cpm:'CPM ライセンスを確認',media_cpm_scope:'この元動画の CPM ライセンスを表示',media_cpm_note:'「読み込み」で現在の環境を取得します。表示を絞り込むだけで、ライセンス作成・更新は行いません。',media_clear_cpm:'すべてのライセンス動画を表示',media_source_note:'元動画 ID',media_cpm_scope_csv:'全件 CSV エクスポート・タイトルインポートは元動画の絞り込み中は無効です。先にすべてのライセンス動画を表示してください。'}
  };
  Object.assign(labels.zh,{media_generate_short:'生成',media_zip_title:'下載全影片字幕 ZIP？',media_zip_confirm:'確認下載',media_zip_cancel:'取消',media_zip_warning:'將查詢並下載目前連線的全部影片字幕，不限勾選影片或目前分頁。影片較多時可能需要較長時間，確認後才會開始。',media_zip_scope:'下載範圍：全部影片',media_zip_selected:'目前勾選（不限制 ZIP 範圍）',media_zip_connection:'下載連線',media_zip_changed:'連線已變更，請重新確認下載範圍。'});
  Object.assign(labels.ja,{media_generate_short:'生成',media_zip_title:'全動画の字幕 ZIP をダウンロードしますか？',media_zip_confirm:'確認してダウンロード',media_zip_cancel:'キャンセル',media_zip_warning:'現在の接続の全動画を調べて字幕をダウンロードします。選択・表示ページには限定されません。動画が多い場合は時間がかかります。確認後に開始します。',media_zip_scope:'ダウンロード対象：全動画',media_zip_selected:'現在の選択（ZIP の対象を限定しません）',media_zip_connection:'ダウンロードする接続',media_zip_changed:'接続が変わりました。対象を再確認してください。'});
  Object.assign(I18N.zh,labels.zh);Object.assign(I18N.ja,labels.ja);
  Object.assign(I18N.zh,{col_tag:'短片與標籤',batch_tag:'生成 Tag',log_tag_ok:'  ✅ Tag 已觸發',log_tag_skip:status=>`  ⚠️ Tag 跳過（status=${status}）`,log_tag_none:'  ⏭ Tag 跳過（無字幕）'});
  Object.assign(I18N.ja,{col_tag:'クリップ・タグ'});
  const $=id=>document.getElementById(id),language=()=>currentLang==='ja'?'ja':'zh',L=key=>labels[language()][key];
  let state=null,booted=false,cpmSource=null,sourceVideo=null,uploadScope='loaded';
  const known=new Map();
  const busy=()=>state?state.busy:!!$('local-operation-status')?.textContent;
  const writable=()=>!!state?.configured&&(state.env==='prod'||state.env==='qa'&&state.qaConfirmed);
  const mode=()=>$('media-generation-mode')?.value||'generate';
  const actionKey=()=> 'media_generate';
  function text(el,value){if(el&&el.textContent!==String(value))el.textContent=String(value);}
  function label(key,tag='span'){const el=document.createElement(tag);el.dataset.i18n=key;el.textContent=L(key);return el;}
  function button(id,key,action){const el=document.createElement('button');el.type='button';if(id)el.id=id;el.className='btn btn-secondary btn-sm';el.append(label(key));el.addEventListener('click',action);return el;}
  function mayAct(){if(busy()){global.toast(L('media_busy'),'info');return false;}return true;}
  function remember(){for(const vod of vodsData)if(vod.id)known.set(vod.id,{id:vod.id,name:vod.name||vod.id});}
  function selectedVideos(){remember();return [...selectedVodIds].map(id=>known.get(id)||{id,name:id});}
  function clearUpload(){if(batchSubFiles.length&&!global.confirm(L('media_discard_files')))return false;global.clearBatchSubList();return true;}
  function showUpload(){
    if(!mayAct())return;remember();
    const candidates=selectedVodIds.size?selectedVideos():vodsData.map(v=>({id:v.id,name:v.name||v.id}));
    if(!candidates.length)return global.toast(L('media_no_videos'),'info');
    const changed=JSON.stringify(candidates.map(v=>v.id))!==JSON.stringify(subVodsData.map(v=>v.id));
    if(changed&&!clearUpload())return;
    subVodsData=candidates;uploadScope=selectedVodIds.size?'selected':'loaded';$('media-upload-panel').hidden=false;$('batch-sub-zone').style.display='block';refresh();$('media-upload-panel').scrollIntoView({block:'nearest'});
  }
  async function loadAllForUpload(){
    if(!mayAct()||!state?.configured||!clearUpload())return;
    // Keep the existing guarded full-list reader for file matching. It does not write.
    subVodsData=[];await global.loadSubVods();uploadScope='all';refresh();
  }
  async function generate(videos){
    if(global.BVCompletionUI)return global.BVCompletionUI.generateSelected(videos);
    if(!mayAct())return;
    if(!videos.length)return global.toast(L('media_no_selection'),'info');
    if(!writable())return global.toast(L('media_protected'),'error');
    // Per-row clicks and batch clicks both call the existing guarded native batch routine.
    // Only subtitle flags are enabled; restore unrelated selections and AI choices afterwards.
    const before=[...selectedVodIds],ids=['b-subtitle','b-translate','b-summary','b-tag','b-cpm'],choices=ids.map(id=>$(id).checked),lang=$('b-trans-lang').value,display=$('b-trans-display').value;
    try{
      selectedVodIds.clear();videos.forEach(v=>selectedVodIds.add(v.id));for(const id of ids)$(id).checked=false;
      $('b-subtitle').checked=mode()!=='translate';$('b-translate').checked=mode()!=='generate';
      $('b-trans-lang').value=$('media-trans-lang').value;$('b-trans-display').value=$('media-trans-display').value;
      await global.confirmBatch();
      for(const video of videos)await global.loadVodDetail(video.id);
    }finally{
      selectedVodIds.clear();before.forEach(id=>selectedVodIds.add(id));ids.forEach((id,index)=>$(id).checked=choices[index]);
      $('b-trans-lang').value=lang;$('b-trans-display').value=display;global.updateBatchBar();refresh();
    }
  }
  function submit(videos){generate(videos).catch(error=>global.toast(error.message,'error'));}
  // A native redraw (including language changes) initially renders placeholders.
  // Reuse only details already loaded in this connection; never issue reads here.
  function restoreVideoDetails(){
    for(const vod of vodsData){
      const detail=vod._detail,row=$('vrow-'+vod.id);if(!detail||!row)continue;
      row.querySelector('.td-sub').innerHTML=global.subBadge(detail.subs||[],vod.id);
      row.querySelector('.td-sum').innerHTML=global.sumStatusBadge(detail.sumStatus,detail.sumResults,vod.id,detail.succeededSubs);
      row.querySelector('.td-tag').innerHTML=global.tagStatusBadge(detail.tagStatus,vod.id,detail.succeededSubs);
    }
  }
  function enhanceVideos(){
    remember();
    for(const row of $('vod-tbody').rows){
      const id=row.querySelector('.vod-cb')?.value,cell=row.querySelector('.td-sub');if(!id||!cell)continue;
      let run=cell.querySelector('[data-media-row-generate]');
      if(!run){run=button('','media_generate_short',()=>submit([known.get(id)||{id,name:id}]));run.dataset.mediaRowGenerate=id;run.classList.add('btn-xs','media-generate-button');cell.append(run);}
      let layout=cell.querySelector(':scope>.media-subtitle-cell');
      if(!layout){layout=document.createElement('div');layout.className='media-subtitle-cell';const tracks=document.createElement('div');tracks.className='media-subtitle-tracks';for(const node of [...cell.childNodes])if(node!==run)tracks.append(node);layout.append(tracks,run);cell.append(layout);}
      text(run,L('media_generate_short'));run.disabled=!!busy()||!writable()||global.BVCompletionUI?.rowBlocked(id)===true;run.title=(writable()?L(actionKey()):L('media_protected'))+' · '+(known.get(id)?.name||id);run.setAttribute('aria-label',run.title);
    }
  }
  function openCpm(vod){if(!mayAct())return;cpmSource={id:vod.id,name:vod.name||vod.id};global.showPage('cpm/cpmvod');refresh();}
  function openSource(vod){if(!mayAct())return;sourceVideo={id:vod.id,name:vod.name||vod.id};global.showPage('vods');if(vod.name&&vod.name!==vod.id){$('vod-search').value=vod.name;global.onVodSearch(vod.name);}refresh();}
  function enhanceCpm(){
    for(const row of $('cpm-vod-tbody').rows){
      const id=row.querySelector('input[type=checkbox]')?.value,content=cpmVodData.find(v=>v.content_id===id);if(!content)continue;
      row.hidden=!!cpmSource&&content.vod_id!==cpmSource.id;
      if(row.hidden){const checkbox=row.querySelector('input[type=checkbox]');if(checkbox.checked){checkbox.checked=false;global.updateCpmVodBatch();}}
      const actions=row.cells[row.cells.length-1];
      if(content.vod_id&&!actions.querySelector('[data-media-source-link]')){const link=button('', 'media_source',()=>openSource({id:content.vod_id,name:content.vod_name||content.vod_id}));link.dataset.mediaSourceLink=content.vod_id;link.classList.add('btn-xs');actions.append(link);}
    }
  }
  function refresh(){
    if(!booted)return;
    const active=$('page-vods').classList.contains('active');$('local-nav-media').classList.toggle('active',active);
    if(active)$('local-nav-media').setAttribute('aria-current','page');else $('local-nav-media').removeAttribute('aria-current');
    text($('page-title-vods'),L('nav_media'));
    text($('media-generate-selected'),L('media_batch_prefix')+' '+L(actionKey()));$('media-generate-selected').disabled=!!busy()||!writable()||!selectedVodIds.size||global.BVCompletionUI?.selectionBlocked([...selectedVodIds])===true;
    $('media-generation-mode').disabled=!!busy();const translating=mode()!=='generate';$('media-translation-options').hidden=!translating;
    $('media-trans-lang').disabled=!!busy();$('media-trans-display').disabled=!!busy();$('media-trans-display').placeholder=L('media_translation_name');
    $('media-trans-lang').setAttribute('aria-label',L('media_target_language'));$('media-generation-mode').setAttribute('aria-label',L('media_mode'));$('media-trans-display').setAttribute('aria-label',L('media_translation_name'));
    $('media-open-upload').disabled=!!busy()||!state?.configured||!vodsData.length;
    $('media-load-all').disabled=!!busy()||!state?.configured;$('media-close-upload').disabled=!!busy();
    text($('media-upload-targets'),L('media_upload_candidates')+'：'+L('media_upload_'+uploadScope)+' · '+subVodsData.length+' '+L('media_count'));
    $('media-source-context').hidden=!sourceVideo;text($('media-source-title'),sourceVideo?L('media_source_note')+'：'+sourceVideo.id+' · '+sourceVideo.name:'');
    $('media-cpm-context').hidden=!cpmSource;text($('media-cpm-title'),cpmSource?L('media_cpm_scope')+'：'+cpmSource.name+' · '+cpmSource.id:'');
    for(const el of document.querySelectorAll('[data-media-cpm-link],[data-media-source-link],#media-clear-cpm'))el.disabled=!!busy();
    const cpmCsv=$('cpm-vod-csv-btn'),cpmInput=$('cpm-title-csv-input'),cpmImport=document.querySelector('button[onclick*="cpm-title-csv-input"]');
    if(cpmSource){cpmCsv.disabled=true;cpmCsv.dataset.mediaScopeBlocked='true';cpmCsv.title=L('media_cpm_scope_csv');cpmImport.disabled=true;cpmImport.dataset.mediaScopeBlocked='true';cpmInput.disabled=true;}
    else{if(cpmCsv.dataset.mediaScopeBlocked){delete cpmCsv.dataset.mediaScopeBlocked;cpmCsv.disabled=!!busy()||!state?.configured||!state.siteId;cpmCsv.title='';}if(cpmImport.dataset.mediaScopeBlocked){delete cpmImport.dataset.mediaScopeBlocked;cpmImport.disabled=!!busy()||!state?.configured||!state.siteId;cpmInput.disabled=false;}}
    enhanceVideos();enhanceCpm();for(const btn of document.querySelectorAll('button[onclick^="openReencodeModal"]')){text(btn,'🎛');btn.title=language()==='ja'?'Profile 変更・再エンコード':'變更 Profile／重新編碼';btn.setAttribute('aria-label',btn.title);} 
  }
  function installZipConfirmation(zip){
    const nativeDownload=global.downloadSubtitlesZip;
    const dialog=document.createElement('div');dialog.id='media-zip-dialog';dialog.className='media-zip-dialog';dialog.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','media-zip-title');dialog.setAttribute('aria-describedby','media-zip-warning');
    const panel=document.createElement('section');panel.className='card media-zip-panel';panel.tabIndex=-1;
    const title=label('media_zip_title','h3');title.id='media-zip-title';const warning=label('media_zip_warning','p');warning.id='media-zip-warning';
    const context=document.createElement('p');context.id='media-zip-context';const scope=document.createElement('p');scope.id='media-zip-scope';
    const actions=document.createElement('div');actions.className='btn-row';const confirm=button('media-zip-confirm','media_zip_confirm',()=>void start()),cancel=button('media-zip-cancel','media_zip_cancel',close);confirm.classList.replace('btn-secondary','btn-primary');actions.append(confirm,cancel);panel.append(title,warning,context,scope,actions);dialog.append(panel);document.body.append(dialog);
    let pending=null,exportRunning=false,opener=null;
    const capture=()=>({profile:state?.profileId,baseUrl:BVPilot.config('base_url'),orgId:BVPilot.config('org_id'),token:BVPilot.config('token')});
    function close(){dialog.hidden=true;pending=null;const previous=opener;opener=null;if(previous?.isConnected)previous.focus({preventScroll:true});}
    function update(){
      confirm.disabled=exportRunning||!!busy()||!state?.configured;
      if(pending&&(!state?.configured||Object.keys(pending).some(key=>pending[key]!==capture()[key])))close();
    }
    global.downloadSubtitlesZip=async function(){
      if(exportRunning||busy()||!state?.configured)return false;
      if(!dialog.hidden){panel.focus({preventScroll:true});return false;}
      pending=capture();opener=document.activeElement;
      const connection=$('local-target-name')?.textContent||'',env=state.env==='qa'?'QA':'Production';
      text(context,L('media_zip_connection')+'：'+connection+' · '+env+' · Org '+pending.orgId);
      text(scope,L('media_zip_scope')+' · '+L('media_zip_selected')+'：'+selectedVodIds.size);
      dialog.hidden=false;update();cancel.focus({preventScroll:true});return false;
    };
    async function start(){
      if(!pending||exportRunning||busy()||!state?.configured)return;
      if(Object.keys(pending).some(key=>pending[key]!==capture()[key])){close();global.toast(L('media_zip_changed'),'info');return;}
      exportRunning=true;close();update();
      try{await nativeDownload.call(global);}catch(error){global.toast(error.message,'error');}finally{exportRunning=false;update();}
    }
    dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
    dialog.addEventListener('keydown',event=>{
      if(event.key==='Escape'){event.preventDefault();close();}
      if(event.key==='Tab'){const controls=[...panel.querySelectorAll('button')].filter(el=>!el.disabled),first=controls[0],last=controls[controls.length-1];if(!first){event.preventDefault();panel.focus();}else if(event.shiftKey&&(document.activeElement===first||document.activeElement===panel)){event.preventDefault();last.focus();}else if(!event.shiftKey&&(document.activeElement===last||document.activeElement===panel)){event.preventDefault();first.focus();}}
    });
    global.addEventListener('bv:context',close);global.addEventListener('bv:state',update);global.addEventListener('bv:page',()=>{if(!dialog.hidden)close();});
    zip.id='media-zip-all';zip.setAttribute('aria-haspopup','dialog');zip.setAttribute('aria-controls','media-zip-dialog');
  }
  function boot(){
    const page=$('page-vods'),card=page.querySelector('.card'),toolbar=card.querySelector('.toolbar-right');
    const intro=label('media_vods_desc','p');intro.className='media-intro';page.querySelector('.page-title').after(intro);
    const settings=document.createElement('section');settings.id='media-generation';settings.className='media-generation-settings';settings.hidden=true;
    const fields=document.createElement('div');fields.className='media-generation-options';const modeLabel=label('media_mode','label');modeLabel.htmlFor='media-generation-mode';
    const select=document.createElement('select');select.id='media-generation-mode';for(const [value,key]of [['generate','media_generate'],['generate_translate','media_generate_translate'],['translate','media_translate']]){const option=label(key,'option');option.value=value;select.append(option);}select.addEventListener('change',refresh);fields.append(modeLabel,select);
    const translations=document.createElement('div');translations.id='media-translation-options';translations.className='media-translation-options';
    const lang=$('b-trans-lang').cloneNode(true);lang.id='media-trans-lang';lang.removeAttribute('onchange');const display=document.createElement('input');display.id='media-trans-display';display.type='text';translations.append(lang,display);fields.append(translations);settings.append(fields);
    const note=label('media_mode_note','p');note.className='media-settings-note';settings.append(note);const explanation=document.createElement('details');explanation.className='media-async-help';explanation.append(label('media_settings','summary'),label('media_async_note','p'));settings.append(explanation);card.before(settings);
    const legacy=document.createElement('div');legacy.id='media-legacy-subtitle-options';legacy.hidden=true;for(const id of ['b-subtitle','b-translate'])legacy.append($(id).closest('label'));for(const id of ['b-trans-lang','b-trans-display'])legacy.append($(id));$('batch-options').append(legacy);
    const ai=document.createElement('details');ai.id='media-video-ai';ai.className='media-batch-group';ai.append(label('media_ai','summary'));for(const id of ['b-summary','b-force-summary','b-tag'])ai.append($(id).closest('label'));ai.append($('b-force-lang-wrap'));$('batch-options').firstElementChild.append(ai);
    const danger=document.createElement('details');danger.id='media-video-delete';danger.className='local-cpm-danger';danger.append(label('media_danger','summary'),label('media_danger_note','p'),document.querySelector('button[onclick="deleteSelectedVods()"]'));$('batch-options').firstElementChild.append(danger);
    const batch=button('media-generate-selected','media_generate',()=>submit(selectedVideos()));batch.classList.add('media-generate-button');$('batch-options').firstElementChild.prepend(batch);
    const upload=document.createElement('section');upload.id='media-upload-panel';upload.className='card media-upload-panel';upload.hidden=true;
    const uploadTitle=label('media_batch_upload','h3'),targets=document.createElement('p');targets.id='media-upload-targets';targets.className='media-upload-targets';
    const actions=document.createElement('div');actions.className='btn-row';actions.append(button('media-load-all','media_load_all',()=>loadAllForUpload().catch(error=>global.toast(error.message,'error'))),button('media-close-upload','media_close_upload',()=>{if(mayAct()){$('media-upload-panel').hidden=true;}}));
    upload.append(uploadTitle,label('media_upload_note','p'),targets,actions,$('batch-sub-zone'));card.after(upload);
    toolbar.append(button('media-open-upload','media_batch_upload',showUpload));
    const zip=document.querySelector('button[onclick="downloadSubtitlesZip()"]');zip.replaceChildren(label('media_zip_all'));toolbar.append(zip);card.append($('sub-dl-progress'));zip.title=L('media_zip_note');installZipConfirmation(zip);
    // The native subtitle table remains hidden solely for the original full-list/upload reader.
    // No second media page, tabs or duplicate working list are exposed.
    $('page-subtitles').hidden=true;
    global.openBatchSubUpload=showUpload;
    const source=document.createElement('section');source.id='media-source-context';source.className='media-scope';source.hidden=true;const sourceTitle=document.createElement('p');sourceTitle.id='media-source-title';source.append(sourceTitle);settings.before(source);
    const cpm=document.createElement('section');cpm.id='media-cpm-context';cpm.className='media-scope';cpm.hidden=true;const cpmTitle=document.createElement('strong');cpmTitle.id='media-cpm-title';cpm.append(cpmTitle,label('media_cpm_note','p'),button('media-clear-cpm','media_clear_cpm',()=>{if(!mayAct())return;cpmSource=null;refresh();}));$('cpm-tab-cpmvod').prepend(cpm);
    const originalCpmImport=global.importCpmTitleCsv;global.importCpmTitleCsv=function(event){if(cpmSource){if(event?.target)event.target.value='';global.toast(L('media_cpm_scope_csv'),'info');return;}return originalCpmImport.call(this,event);};
    const originalCpmCsv=global.exportCpmVodCsv;global.exportCpmVodCsv=function(...args){if(cpmSource){global.toast(L('media_cpm_scope_csv'),'info');return Promise.resolve();}return originalCpmCsv.apply(this,args);};
    const originalToggle=global.toggleAllCpmVods;global.toggleAllCpmVods=function(checked){if(busy())return;originalToggle(checked);if(cpmSource){for(const cb of document.querySelectorAll('.cpm-vod-cb'))if(cb.closest('tr').hidden)cb.checked=false;global.updateCpmVodBatch();}};
    for(const name of ['cpmVodBatchPublish','cpmVodBatchDelete']){const original=global[name];global[name]=function(...args){if(cpmSource){for(const cb of document.querySelectorAll('.cpm-vod-cb'))if(cb.closest('tr').hidden)cb.checked=false;}return original.apply(this,args);};}
    const nativeRender=global.renderVodTable;
    global.renderVodTable=function(...args){
      const result=nativeRender.apply(this,args);
      if(vodFilter==='incomplete')global.renderIncompleteTable();else restoreVideoDetails();
      refresh();return result;
    };
    const oldCheck=global.updateBatchBar;global.updateBatchBar=function(...args){const result=oldCheck.apply(this,args);refresh();return result;};
    page.addEventListener('change',refresh);
    booted=true;global.applyLang();refresh();
    global.addEventListener('bv:page',refresh);global.addEventListener('bv:state',event=>{state=event.detail;refresh();});
    global.addEventListener('bv:context',()=>{cpmSource=null;sourceVideo=null;known.clear();uploadScope='loaded';$('media-upload-panel').hidden=true;for(const id of ['media-video-ai','media-video-delete'])$(id).open=false;$('media-generation-mode').value='generate';$('media-trans-display').value='';refresh();});
    const observer=new MutationObserver(refresh);for(const id of ['vod-tbody','cpm-vod-tbody'])observer.observe($(id),{childList:true,subtree:true});
    const langObserver=new MutationObserver(()=>{zip.title=L('media_zip_note');refresh();});langObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    global.dispatchEvent(new Event('bv:media-ready'));
  }
  Object.defineProperty(global,'BVMediaUI',{value:Object.freeze({openCpm,openSource,generate:videos=>generate(videos.map(v=>({id:v.id,name:v.name||v.id}))),uploadScope:()=>uploadScope}),writable:false});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window);
