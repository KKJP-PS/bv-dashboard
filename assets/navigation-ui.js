/* Presentation/navigation only. Existing handlers, controls and safety modules remain unchanged. */
(function(global){
  'use strict';
  const $=id=>document.getElementById(id);
  const texts={
    zh:{about:'關於 BV Dashboard',intro:'影片需先透過 BlendVision One 上傳至 VOD。上傳時可設定 Encoding Profile、字幕、翻譯及 AI 處理。',purpose:'BV Dashboard 主要補足原生 CMS 缺乏的批次管理功能，讓使用者能一次處理大量影片的字幕、翻譯、摘要及 Tagging，並透過 CPM 將授權影片組織成課程、分類及測驗，供 BlendVision AiM 使用。',flowOne:'One → VOD',flowOneNote:'先上傳與處理原始影片',flowCpm:'VOD → CPM',flowCpmNote:'管理授權影片與內容',flowCourse:'CPM → 課程／分類／測驗',flowCourseNote:'組織內容，供 AiM 使用',sop:'操作手冊 / SOP',sopNote:'選擇入口，直接開啟對應模組的操作指南。',vod:'影片一覽',licensed:'授權影片',course:'課程管理',outline:'分類（階層設定）',quiz:'AI 自動測驗生成',open:'📖 操作指南',guideTitle:'影片一覽操作指南',close:'關閉',manual:'FAQ / 常見問題',partA:'A. 單支影片操作',partB:'B. 勾選影片後的批次操作',partC:'C. 自動補齊影片內容',rowSub:'字幕旁的「生成」只處理這支影片，並顯示字幕語言與狀態。已有字幕／已送出的項目不重複生成。',rowSummary:'摘要欄依已完成字幕顯示摘要狀態及可用生成動作；右側「摘要強制重產」使用原本的語言選擇與確認流程。',rowTag:'「短片與標籤」欄顯示 Tagging 狀態；「生成 Tag」使用已完成的字幕，不會代替字幕生成。',rowEncoding:'四格／控制圖示：選擇 Encoding Profile，驗證後重新執行 Encoding。Default、H.264-720P-ONLY-30fps、HMN-720p-480p-360p-noDRM 與 Custom Profile ID 保持原設定。',rowRefresh:'更新這支影片的字幕、摘要與 Tag 狀態，不等於重新生成。',rowUpload:'上傳這支影片的字幕；先選語言與檔案，再按既有上傳確認。',rowCpm:'加入 CPM 授權影片，請先確認 Org／CPM Site ID；不等於建立課程。',rowOther:'影片名稱可雙擊修改；「＋更多」可展開更多字幕軌。其他可用操作與原本的視窗／確認不變。',selection:'先勾選多支影片；左側「已選 N 筆」只顯示當次選取範圍。',batchSub:'「批次生成字幕」是獨立按鈕，只處理勾選影片；不與 🚀 執行強制合併。',batchAi:'展開「AI 處理：摘要／標籤」勾選摘要生成、強制重新生成及生成 Tag；保留原本的強制語言選擇。',batchRun:'「🚀 執行」只執行當次已勾選的處理項目，不會自動執行所有功能。選好摘要／Tag／＋CPM 等項目後再執行；未勾選的功能不執行。',batchCpm:'＋CPM 是處理項目 Checkbox，勾選後會由 🚀 執行處理，不是獨立的加入按鈕。',batchEncoding:'Encoding Profile 是獨立操作：對當次勾選影片選 Profile、驗證再執行，不由 🚀 執行自動啟動。',batchClear:'取消選取只清除勾選，不刪除影片。',batchDelete:'刪除影片是獨立危險操作，會影響原始影片；若無法直接刪除，原流程可能刪除對應 CPM 內容再重試。先備份並核對對象。',subtitleBase:'字幕是後續多數 AI 處理的基礎。若尚無字幕，先生成並確認完成，再執行需要字幕資料的摘要、Tagging 等功能；不會自動串接全部工作。',autoScope:'自動補齊會檢查目前組織的全部影片，不限分頁與勾選。手動批次只處理你勾選的影片。',autoMissing:'只針對確認缺少的項目補齊；已有、處理中或狀態不明的項目不當成缺失覆寫。',autoComplete:'必須先完成全部影片檢查，才可執行批次補齊；中途數量是暫定結果。保留進度、停止檢查與狀態顯示。',autoFresh:'完整結果保留 5 分鐘並在送出前重驗候選。資料或連線變更、結果過期後需重新檢查。生成為非同步，送出不代表後端完成。',safety:'本指南不會寫入。實際操作仍使用你自己的 token 與原有 QA 授權／Production 每次指令雙重確認；請核對環境、Org／Site 和選取範圍。',cancel:'取消選取',delete:'刪除影片',references:'參考資料',referenceNote:'CPM 歷史／共用資料。Google Drive 依原本權限開啟；連結不授予檔案存取權，也不會自動匯入。',folder:'CPM 共用資料夾'},
    ja:{about:'BV Dashboard について',intro:'動画は先に BlendVision One から VOD にアップロードします。アップロード時に Encoding Profile・字幕・翻訳・AI 処理を設定できます。',purpose:'BV Dashboard は元の CMS に不足する一括管理を補い、多数の動画の字幕・翻訳・要約・Tagging をまとめて処理します。CPM のライセンス動画をカリキュラム・分類・テストに編成し、BlendVision AiM で利用します。',flowOne:'One → VOD',flowOneNote:'元動画のアップロード・処理',flowCpm:'VOD → CPM',flowCpmNote:'ライセンス動画とコンテンツの管理',flowCourse:'CPM → 課程／分類／テスト',flowCourseNote:'AiM 向けにコンテンツを編成',sop:'操作マニュアル / SOP',sopNote:'入口を選ぶと、対象モジュールと操作ガイドを直接開きます。',vod:'動画一覧',licensed:'ライセンス動画',course:'カリキュラム管理',outline:'分類（階層設定）',quiz:'AI テスト自動生成',open:'📖 操作ガイド',guideTitle:'動画一覧の操作ガイド',close:'閉じる',manual:'FAQ / よくある質問',partA:'A. 動画ごとの操作',partB:'B. 選択した動画の一括操作',partC:'C. 不足コンテンツの自動補完',rowSub:'字幕横の「生成」はその動画だけを処理します。字幕言語・状態を表示し、既存字幕や送信済みの項目は重複生成しません。',rowSummary:'要約欄は完成済み字幕に基づく状態・生成操作を表示します。右側の強制再生成は既存の言語選択・確認フローを使います。',rowTag:'クリップ・タグ欄で Tagging の状態を確認します。タグ生成は完成済み字幕を使用し、字幕生成の代わりにはなりません。',rowEncoding:'四分割／コントロールのアイコン：Encoding Profile を選択・検証して再エンコードします。Default・H.264-720P-ONLY-30fps・HMN-720p-480p-360p-noDRM・Custom Profile ID の設定は変更しません。',rowRefresh:'この動画の字幕・要約・Tag の状態を更新します。再生成ではありません。',rowUpload:'この動画の字幕をアップロードします。言語とファイルを選び、既存のアップロード確認を行います。',rowCpm:'CPM のライセンス動画に追加します。先に Org／CPM Site ID を確認してください。課程作成とは別です。',rowOther:'動画名はダブルクリックで変更できます。「＋その他」で追加字幕を表示します。既存の操作・画面・確認は維持します。',selection:'複数動画を選択します。左側の選択件数は今回の対象を示す状態表示です。',batchSub:'「一括 字幕を生成」は独立ボタンで、選択動画だけを処理します。🚀 実行には統合しません。',batchAi:'「AI 処理：要約・タグ」を開き、要約生成・強制再生成・タグ生成を選択します。既存の強制言語選択も維持します。',batchRun:'「🚀 実行」は今回チェックした処理だけを実行し、全機能を自動実行しません。要約・Tag・＋CPM などの項目を選んでから実行してください。',batchCpm:'＋CPM は処理項目のチェックボックスです。チェック後、🚀 実行で処理します。独立した追加ボタンではありません。',batchEncoding:'Encoding Profile は独立操作です。選択動画の Profile を選び、検証後に実行します。🚀 実行から自動起動しません。',batchClear:'選択解除はチェックを外すだけで、動画を削除しません。',batchDelete:'動画削除は独立した危険操作で、元動画に影響します。直接削除できない場合、既存フローは関連 CPM コンテンツを削除して再試行する場合があります。バックアップと対象を確認してください。',subtitleBase:'字幕は多くの AI 処理の前提です。字幕なしの場合は先に生成・完了確認し、字幕を使う要約・Tagging を実行します。全処理を自動で連続実行しません。',autoScope:'自動補完は現在の組織の全動画を確認します。ページ・選択には限定されません。手動一括操作は選択した動画だけです。',autoMissing:'確認できた不足だけを補完します。既存・処理中・状態不明の項目は不足とみなして上書きしません。',autoComplete:'全動画確認の完了後のみ一括補完できます。途中の件数は暫定です。進捗・停止・状態表示は維持します。',autoFresh:'完了結果は5分間利用し、送信前に候補を再確認します。データ／接続変更や期限切れでは再確認が必要です。生成は非同期で、送信は完了を意味しません。',safety:'ガイド自体は書き込みません。実操作は自分の token、QA の承認／Production の操作ごとの二段階確認を使います。環境・Org／Site・選択を確認してください。',cancel:'選択解除',delete:'動画を削除',references:'参考資料',referenceNote:'CPM の履歴・共通資料です。Google Drive の既存権限が必要で、リンクは権限を付与せず、自動インポートもしません。',folder:'CPM 共通フォルダー'}
  };
  const references=[['folder','https://drive.google.com/drive/folders/1fG8sFYWkuNnjSpH8EJhkRSAKtIf9R2is'],['Nikkei','https://drive.google.com/drive/folders/1-s93DEYrBWjhzcjgBG7RFiAGnA10JR8P'],['Hajimari','https://drive.google.com/drive/folders/1w6MGDIlKzycdjcd7n3ZCPCG6sNTf316O']];
  const language=()=>document.documentElement.lang==='ja'?'ja':'zh',T=key=>texts[language()][key];
  let state=null,dialog,opener=null,guideButton,encoding,cancelButton,dangerSummary,refsSection;
  function node(tag,key,className){const el=document.createElement(tag);if(key){el.dataset.uxText=key;el.textContent=T(key);}if(className)el.className=className;return el;}
  function setText(el,value){if(el&&el.textContent!==value)el.textContent=value;}
  function relabel(){for(const el of document.querySelectorAll('[data-ux-text]'))setText(el,T(el.dataset.uxText));}
  function openVodGuide(){if(!$('page-vods').classList.contains('active')||document.getElementById('production-write-dialog'))return;opener=document.activeElement;dialog.hidden=false;$('ux-guide-close').focus({preventScroll:true});}
  function closeVodGuide(){if(!dialog||dialog.hidden)return;dialog.hidden=true;const previous=opener;opener=null;if(previous?.isConnected)previous.focus({preventScroll:true});}
  function sop(route){
    if(state?.busy)return;
    global.showPage(route);
    if(route==='vods'){if($('page-vods').classList.contains('active'))openVodGuide();return;}
    const tab=route.split('/')[1];if(!$('page-cpm').classList.contains('active')||global.BVCpmUI?.activeTab()!==tab)return;
    if(tab==='quiz')$('local-quiz-mode-ai')?.click();
    const guide=$('local-cpm-guide');guide.open=true;guide.scrollIntoView({block:'nearest'});
  }
  function home(){
    const page=$('page-home');if($('ux-home-about'))return;
    const about=node('section',null,'card ux-home-about');about.id='ux-home-about';about.setAttribute('aria-labelledby','ux-home-about-title');
    const title=node('h3','about');title.id='ux-home-about-title';about.append(title,node('p','intro'),node('p','purpose'));
    const flow=node('ol',null,'ux-home-flow');for(const [head,note] of [['flowOne','flowOneNote'],['flowCpm','flowCpmNote'],['flowCourse','flowCourseNote']]){const step=node('li');step.append(node('strong',head),node('span',note));flow.append(step);}about.append(flow);
    const hero=page.querySelector('.local-hero');hero.after(about);
    const section=node('section',null,'ux-home-sops');section.id='ux-home-sops';section.setAttribute('aria-labelledby','ux-home-sops-title');const heading=node('h3','sop');heading.id='ux-home-sops-title';section.append(heading,node('p','sopNote'));
    const links=node('div',null,'ux-sop-links');for(const [route,key,icon]of [['vods','vod','🎬'],['cpm/cpmvod','licensed','🎬'],['cpm/program','course','📚'],['cpm/outline','outline','🗂️'],['cpm/quiz','quiz','🧠']]){const button=node('button',null,'btn btn-secondary');button.type='button';button.dataset.uxSop=route;button.append(document.createTextNode(icon+' '),node('span',key));button.addEventListener('click',()=>sop(route));links.append(button);}section.append(links);page.querySelector('.local-overview-bottom').before(section);
  }
  function item(list,icon,key){const li=node('li',null,'ux-guide-item');const glyph=node('span',null,'ux-guide-icon');glyph.textContent=icon;glyph.setAttribute('aria-hidden','true');li.append(glyph,node('p',key));list.append(li);return glyph;}
  function vodGuide(){
    const title=$('page-title-vods'),row=node('div',null,'ux-vod-heading');title.before(row);row.append(title);guideButton=node('button','open','btn btn-secondary btn-sm');guideButton.id='ux-vod-guide';guideButton.type='button';guideButton.setAttribute('aria-haspopup','dialog');guideButton.setAttribute('aria-controls','ux-vod-guide-dialog');guideButton.addEventListener('click',openVodGuide);row.append(guideButton);
    dialog=node('div',null,'ux-guide-dialog');dialog.id='ux-vod-guide-dialog';dialog.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','ux-guide-title');dialog.setAttribute('aria-describedby','ux-guide-safety');
    const panel=node('section',null,'ux-guide-panel');panel.tabIndex=-1;const header=node('div',null,'ux-guide-heading');const heading=node('h2','guideTitle');heading.id='ux-guide-title';const close=node('button','close','btn btn-secondary');close.id='ux-guide-close';close.type='button';close.addEventListener('click',closeVodGuide);header.append(heading,close);panel.append(header);
    const safety=node('p','safety','ux-guide-note');safety.id='ux-guide-safety';panel.append(safety);
    const a=node('section');a.dataset.uxGuidePart='a';a.append(node('h3','partA'));const rows=node('ul',null,'ux-guide-items');for(const [icon,key]of [['生成','rowSub'],['📝','rowSummary'],['Tag','rowTag'],['🎛','rowEncoding'],['🔄','rowRefresh'],['📄+','rowUpload'],['＋C','rowCpm'],['⋯','rowOther']]){const glyph=item(rows,icon,key);if(key==='rowEncoding')glyph.dataset.uxRowEncoding='1';}a.append(rows);panel.append(a);
    const b=node('section');b.dataset.uxGuidePart='b';b.append(node('h3','partB'),node('p','selection'));const batch=node('ul',null,'ux-guide-items');for(const [icon,key]of [['生成','batchSub'],['☑ 📝 Tag','batchAi'],['🚀','batchRun'],['☑ ＋CPM','batchCpm'],['▦','batchEncoding'],['✕','batchClear'],['🗑','batchDelete']])item(batch,icon,key);b.append(batch,node('p','subtitleBase','ux-guide-note'));panel.append(b);
    const c=node('section');c.dataset.uxGuidePart='c';c.append(node('h3','partC'));const auto=node('ul',null,'ux-guide-items');for(const [icon,key]of [['全庫','autoScope'],['✓','autoMissing'],['⏳','autoComplete'],['↻','autoFresh']])item(auto,icon,key);c.append(auto);panel.append(c);
    const manual=node('a','manual');manual.href='user-guide.html#videos';manual.target='_blank';manual.rel='noopener noreferrer';panel.append(manual);dialog.append(panel);document.body.append(dialog);
    dialog.addEventListener('click',event=>{if(event.target===dialog)closeVodGuide();});dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeVodGuide();}if(event.key==='Tab'){const controls=[...panel.querySelectorAll('button,a[href]')].filter(el=>!el.disabled);const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&(document.activeElement===first||document.activeElement===panel)){event.preventDefault();last.focus();}else if(!event.shiftKey&&(document.activeElement===last||document.activeElement===panel)){event.preventDefault();first.focus();}}});
  }
  function toolbar(){
    const bar=$('batch-options').firstElementChild;bar.classList.add('ux-batch-toolbar');
    const selected=$('batch-selected-label'),batch=$('media-generate-selected'),ai=$('media-video-ai'),run=bar.querySelector('button[onclick="confirmBatch()"]'),cpm=$('b-cpm').closest('label'),cancel=bar.querySelector('button[onclick="selectNoneVods()"]'),danger=$('media-video-delete');
    encoding=bar.querySelector('button[onclick="openReencodeModal()"]');encoding.id='ux-batch-encoding';encoding.classList.add('ux-encoding-label');run.id='ux-batch-run';cancel.id='ux-batch-cancel';cancelButton=cancel;dangerSummary=danger.querySelector('summary');
    selected.classList.add('ux-batch-count');selected.setAttribute('role','status');selected.setAttribute('aria-live','polite');
    // Move the same nodes only: no cloning, reset, event substitution or combined workflow.
    for(const el of [selected,batch,ai,run,encoding,cpm,cancel,danger])bar.append(el);
    cpm.classList.add('ux-batch-cpm');danger.classList.add('ux-batch-danger');
    const cancelLabel=cancel.querySelector('span');if(cancelLabel){cancelLabel.setAttribute('data-i18n','ux_cancel_selection');cancelLabel.dataset.uxText='cancel';}
  }
  function cpmReferences(){
    refsSection=node('section',null,'ux-cpm-references');refsSection.id='ux-cpm-references';refsSection.setAttribute('aria-labelledby','ux-cpm-references-title');const title=node('h4','references');title.id='ux-cpm-references-title';refsSection.append(title,node('p','referenceNote'));
    const links=node('div',null,'ux-reference-links');for(const [key,href]of references){const link=node('a',key==='folder'?key:null);if(key!=='folder')link.textContent=key;link.href=href;link.target='_blank';link.rel='noopener noreferrer';links.append(link);}refsSection.append(links);$('local-cpm-guide').append(refsSection);
  }
  function syncEncodingTips(){
    for(const button of document.querySelectorAll('#page-vods button[onclick^="openReencodeModal"]')){
      const tip='Encoding Profile を変更して再エンコード';
      if(button.title!==tip)button.title=tip;
      if(button.getAttribute('aria-label')!==tip)button.setAttribute('aria-label',tip);
    }
  }
  function refresh(){
    relabel();guideButton.disabled=!!state?.busy;for(const button of document.querySelectorAll('[data-ux-sop]'))button.disabled=!!state?.busy;
    syncEncodingTips();
    const span=cancelButton.querySelector('[data-ux-text]');setText(span,T('cancel'));setText(dangerSummary,'🗑 '+T('delete'));
    const rowIcon=document.querySelector('#vod-tbody button[onclick^="openReencodeModal"]');if(rowIcon)setText(document.querySelector('[data-ux-row-encoding]'),rowIcon.textContent);
  }
  function boot(){Object.assign(I18N.zh,{ux_cancel_selection:texts.zh.cancel});Object.assign(I18N.ja,{ux_cancel_selection:texts.ja.cancel});home();vodGuide();toolbar();cpmReferences();refresh();
    global.addEventListener('bv:state',event=>{state=event.detail;refresh();});global.addEventListener('bv:page',()=>{if(!$('page-vods').classList.contains('active'))closeVodGuide();refresh();});global.addEventListener('bv:context',closeVodGuide);
    const locale=new MutationObserver(refresh);locale.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    const rows=new MutationObserver(refresh);rows.observe($('vod-tbody'),{childList:true,subtree:true});
    const tips=new MutationObserver(syncEncodingTips);tips.observe($('page-vods'),{attributes:true,subtree:true,attributeFilter:['title','aria-label']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window);
