/* Local presentation/configuration adapter. Original operation function bodies are retained. */
(function(global){
  'use strict';
  const M=global.BVLocalProfiles, legacy=global.BVLegacyI18n, pilot=global.BVPilot;
  const zh={local_browser_only:'本機預覽 · 不會部署',local_navigation:'工作空間',local_home:'總覽',local_personal:'組織/API設定',local_workspace:'BLENDVISION WORKSPACE',local_profile:'連線 Profile',local_pilot:'LOCAL PREVIEW / INTERNAL PILOT',local_hero_title:'讓每天的管理工作更清楚。',local_hero_desc:'先選擇環境與連線，再處理影片、字幕和 CPM。核心操作沿用原始功能。',local_setup:'設定我的連線',local_go_vods:'開啟影片管理',local_stat_env:'目前環境',local_stat_vods:'已載入影片',local_stat_subs:'字幕頁影片',local_stat_access:'寫入狀態',local_not_auto:'不會自動讀取 API',local_current_data:'僅顯示本次載入資料',local_prod_locked:'Production 每次寫入需雙重確認',local_daily:'日常工作',local_core_kept:'沿用原始操作流程',local_vods_desc:'查詢、CSV、字幕生成與批次操作。',local_subs_desc:'上傳、下載、檢查與批次處理字幕。',local_cpm_desc:'管理 Program、VOD、Quiz 與 Outline。',local_open_module:'開啟模組 →',local_quick_check:'開始前檢查',local_check_env:'確認 QA／Production 與 Org／Site。',local_check_token:'BV API token 只保留於本次頁面，不會存入 Profile。',local_check_qa:'QA 寫入需另行勾選確認；切換環境會撤銷授權。',local_build_status:'本機改版狀態',local_build_note:'這是獨立本機版本，不會推送、部署或合併。Prod → QA 全同步已移到組織/API設定的進階入口。',local_preview_label:'UI PREVIEW · 核心程式保留',local_profile_title:'我的連線 Profile',local_profile_hint:'非秘密設定保存在本瀏覽器；token 不會保存或跨環境沿用。',local_new_profile:'＋ 新增 Profile',local_profile_name:'Org 名',local_environment:'環境',local_save_profile:'儲存 Profile',local_profile_note:'下方原始連線欄位會套用至目前 Profile。Org／Site／Base URL 可保存；token 重新整理後需再輸入。',local_advanced_tools:'進階工具',local_advanced_hint:'低頻使用，不放在主導航',local_sync_hint:'Prod → QA 全同步維持原始程式；此入口只是介面整理，不代表額外授權。',local_open_sync:'開啟 Prod → QA 進階同步',local_sync_title:'進階同步 · QA 目標',local_sync_scope:'主要連線鎖定 QA；Production 僅供讀取。請先設定兩邊 Profile，並在 QA 設定中明確授權寫入。',local_back_compare:'返回日常比較',local_reencode_title:'🔁 VOD 重編碼／Profile 變更',local_reencode_check:'🔍 驗證 Profile／VOD',local_reencode_run:'🚀 執行重編碼',local_close:'關閉',local_reencode_warning:'⚠️ 此操作會為既有 VOD 建立新的編碼工作。對播放、字幕與 DRM 的影響由後端決定，請先於 QA 確認。'};
  const ja={local_browser_only:'ローカルプレビュー · 配信しません',local_navigation:'ワークスペース',local_home:'概要',local_personal:'組織・API設定',local_workspace:'BLENDVISION WORKSPACE',local_profile:'接続 Profile',local_pilot:'LOCAL PREVIEW / INTERNAL PILOT',local_hero_title:'毎日の管理作業を、もっと明確に。',local_hero_desc:'環境と接続を確認してから、動画・字幕・CPM を管理します。既存の操作フローを維持しています。',local_setup:'接続を設定',local_go_vods:'動画管理を開く',local_stat_env:'現在の環境',local_stat_vods:'読み込み済み動画',local_stat_subs:'字幕ページの動画',local_stat_access:'書き込み状態',local_not_auto:'API の自動読み込みはしません',local_current_data:'今回読み込んだデータのみ',local_prod_locked:'Production 書き込みは二段階確認',local_daily:'日常の作業',local_core_kept:'既存の操作フローを維持',local_vods_desc:'一覧、CSV、字幕生成、バッチ処理。',local_subs_desc:'字幕のアップロード、ダウンロード、確認。',local_cpm_desc:'Program・VOD・Quiz・Outline を管理。',local_open_module:'モジュールを開く →',local_quick_check:'開始前の確認',local_check_env:'QA／Production と Org／Site を確認。',local_check_token:'BV API token は今回のページだけに保持します。',local_check_qa:'QA 書き込みには別途承認が必要です。環境切替時に解除します。',local_build_status:'ローカル改版の状態',local_build_note:'独立したローカル版です。push・配信・merge は行いません。Prod → QA 全同期は組織/API設定の詳細ツールに移動しました。',local_preview_label:'UI PREVIEW · コアコード維持',local_profile_title:'接続 Profile',local_profile_hint:'秘密でない設定はこのブラウザに保存します。token は保存・流用しません。',local_new_profile:'＋ Profile を追加',local_profile_name:'Org 名',local_environment:'環境',local_save_profile:'Profile を保存',local_profile_note:'下の既存接続欄が現在の Profile に適用されます。Org／Site／Base URL は保存できますが、token は再読み込み後に再入力が必要です。',local_advanced_tools:'詳細ツール',local_advanced_hint:'使用頻度が低いため通常ナビには表示しません',local_sync_hint:'全同期の既存コードは維持しています。表示の整理であり、追加権限の付与ではありません。',local_open_sync:'Prod → QA 詳細同期を開く',local_sync_title:'詳細同期 · QA が対象',local_sync_scope:'メイン接続は QA 固定、Production は読み取り専用です。両方の Profile と QA 書き込み承認を確認してください。',local_back_compare:'通常の比較に戻る',local_reencode_title:'🔁 VOD Re-encode／Profile 変更',local_reencode_check:'🔍 Profile／VOD を検証',local_reencode_run:'🚀 Re-encode を実行',local_close:'閉じる',local_reencode_warning:'⚠️ 既存 VOD に新しいエンコードジョブを作成します。配信・字幕・DRM への影響はバックエンド仕様に依存します。先に QA で確認してください。'};
  Object.assign(I18N.zh,zh,{local_quiz_title_ph:'例：經營策略課程 Quiz',local_quiz_id_ph:'留空 → 新建',local_sub_display_ph:'例：日文',local_prod_token_ph:'Production 的 BV API token',local_cpm_title_csv:'以 CSV 的 cpm_title 欄位更新標題',subtitle:'營運工作台',local_compare_nav:'QA／Prod 比較'});Object.assign(I18N.ja,ja,{local_quiz_title_ph:'例：経営戦略コース Quiz',local_quiz_id_ph:'空白 → 新規作成',local_sub_display_ph:'例：日本語',local_prod_token_ph:'Production の BV API token',local_cpm_title_csv:'CSV の cpm_title 列で title を上書き',subtitle:'運用ワークスペース',local_compare_nav:'QA／Prod 比較'});
  const settingsText={"zh": {"local_settings_intro": "選擇或新增 Profile，在同一區塊完成連線設定，再儲存並測試。", "local_profile_title": "Profile 與 API 連線", "local_profile_hint": "一個 Profile 就是一組環境與 API 連線。選擇後，直接編輯下方欄位。", "local_new_profile": "＋ 新增連線 Profile", "local_profile_note": "Profile 名稱、URL、Org／Site 與預設語言一起儲存；API token 不會寫入 Profile。", "local_environment_help": "環境在建立時指定；切換 QA／Production 請選擇對應的 Profile。", "local_url_help": "已依環境帶入預設 URL；請確認這是本次要連線的 API。", "local_org_help": "連線時必填，請使用這個環境的 Organization ID。", "local_token_help": "連線時必填；只保留在本頁，重新整理後需再輸入。", "local_site_help": "CPM 使用同一組 Org ID，另外需要 Site ID；影片查詢可先留空。", "local_token_ph": "Token（不需加 Bearer）", "local_safety_details": "Token 與寫入保護說明", "local_generation_title": "共用生成預設", "local_generation_hint": "非必要，所有 Profile 共用", "local_generation_note": "摘要格式、內容類型與長度會與下方連線設定一起儲存。", "local_save_connection": "儲存此 Profile 與連線", "local_test_connection": "測試已儲存的連線", "local_extras_title": "比較與進階工具", "local_extras_hint": "日常連線不需要設定這一區", "local_secondary_title": "比較用次要連線", "local_secondary_hint": "唯讀，取自 Production Profile", "local_secondary_note": "只供 QA／Production 比較使用。這些欄位自動套用已選擇的 Production Profile；如需修改，請編輯該 Profile，不要在這裡重新輸入。", "local_edit_production": "編輯 Production Profile", "local_advanced_tools": "進階同步工具", "local_advanced_hint": "低頻使用，預設收合"}, "ja": {"local_settings_intro": "Profile を選択・追加し、同じエリアで接続情報を入力してから保存・テストしてください。", "local_profile_title": "Profile と API 接続", "local_profile_hint": "1つの Profile が環境と API 接続の組み合わせです。選択後、すぐ下の項目を編集できます。", "local_new_profile": "＋ 接続 Profile を追加", "local_profile_note": "Profile 名・URL・Org／Site・既定言語を一緒に保存します。API token は Profile に保存しません。", "local_environment_help": "環境は作成時に指定します。QA／Production の切り替えは対応する Profile を選択してください。", "local_url_help": "環境に応じた既定 URL を入力済みです。今回の接続先 API を確認してください。", "local_org_help": "接続に必須です。この環境の Organization ID を入力してください。", "local_token_help": "接続に必須です。このページだけで保持し、再読み込み後は再入力が必要です。", "local_site_help": "CPM は同じ Org ID を使用し、別途 Site ID が必要です。通常の動画検索では空欄でも使えます。", "local_token_ph": "Token（Bearer は不要）", "local_safety_details": "Token と書き込み保護の説明", "local_generation_title": "共通の生成設定", "local_generation_hint": "任意・すべての Profile で共通", "local_generation_note": "要約形式・コンテンツ種類・長さは下の接続設定と一緒に保存します。", "local_save_connection": "この Profile と接続を保存", "local_test_connection": "保存済みの接続をテスト", "local_extras_title": "比較・詳細ツール", "local_extras_hint": "通常の接続では設定不要です", "local_secondary_title": "比較用の副接続", "local_secondary_hint": "読み取り専用・Production Profile を適用", "local_secondary_note": "QA／Production 比較専用です。選択済みの Production Profile を自動適用します。変更する場合はその Profile を編集し、ここで再入力しないでください。", "local_edit_production": "Production Profile を編集", "local_advanced_tools": "詳細同期ツール", "local_advanced_hint": "使用頻度が低いため通常は閉じます"}};
  Object.assign(settingsText.zh,{local_org_help:'請填 BlendVision One 內這個環境的 Org ID，需與 API token 所屬組織一致。',local_token_help:'到 BlendVision One「開發者」發行新的 API token。不要加 Bearer；只保留於本頁，重新整理後須重填。',local_site_help:'到 BlendVision One「Site」的設定取得 CPM Site ID。使用 CPM 時必填，需屬於上方 Org；一般影片查詢可留空。',local_profile_name_help:'請填 BlendVision One 裡的組織名，方便辨識；本工具不會自動讀取或驗證組織名，真正目標以 Org ID 為準。',local_profile_note:'Org 名、URL、Org／Site 與預設語言一起保存；API token 不會保存。'});
  Object.assign(settingsText.ja,{local_org_help:'BlendVision One 内の、この環境の Org ID を入力します。API token の所属組織と一致させてください。',local_token_help:'BlendVision One の「開発者」で新しい API token を発行します。Bearer は不要です。このページのみ保持し、再読み込み後は再入力します。',local_site_help:'BlendVision One の「Site」の設定で CPM Site ID を確認します。CPM には必須で、上の Org に所属する Site を指定します。通常の動画検索では空欄でも使えます。',local_profile_name_help:'BlendVision One 内の組織名を入力して識別に使います。自動取得・検証はしません。実際の操作対象は Org ID で確認してください。',local_profile_note:'Org 名・URL・Org／Site・既定言語を保存します。API token は保存しません。'});
  Object.assign(I18N.zh,{local_user_guide:'使用說明'});Object.assign(I18N.ja,{local_user_guide:'利用ガイド'});
  Object.assign(I18N.zh,settingsText.zh);Object.assign(I18N.ja,settingsText.ja);
  Object.assign(I18N.zh,{local_test_secondary:'測試 Production 次要連線'});Object.assign(I18N.ja,{local_test_secondary:'Production の副接続をテスト'});
  const uiText={zh:{orgMissing:'Org 未設定',siteMissing:'Site 未設定',notConfigured:'請先設定連線',needsToken:'需輸入 BV API token',notTested:'token 已輸入 · 尚未測試',connected:'連線測試成功',busy:'操作進行中，暫時不能切換環境或 Profile。',notReady:'請先在組織/API設定儲存正確的環境 URL、Org ID 與 BV API token。',discard:'切換 Profile 會捨棄未儲存設定，並清除目前載入資料、選取項目與未送出的預覽。要繼續嗎？',saved:'Profile 的非秘密設定已保存；token 僅留在本頁。',invalid:'Profile 與 Base URL 環境不符。QA 請使用原始 QA URL 或核准的 QA BlendVision 網域；Production 使用既有正式 URL。',newTitle:'新增連線 Profile',name:'Org 名',env:'環境',cancel:'取消',create:'建立並設定連線',setupNext:'先命名並選擇環境；建立後會直接帶你填寫這個 Profile 的 Base URL、Org ID 與 API token。',setupMissing:'請完成 {0}，再儲存此 Profile 並測試連線。',setupSaved:'連線設定已儲存，接著可按「測試已儲存的連線」。',setupReady:'連線測試已通過，可以開始使用此 Profile。',nameRequired:'請輸入 Profile 名稱。',comparison:'QA／Production 比較',advanced:'Prod → QA 進階同步',protected:'每次指令雙重確認',qaAllowed:'QA 已授權',notLoaded:'尚未載入此環境的資料',localOnly:'Profile 只保存於本瀏覽器，不是 SSO 雲端帳戶。',operation:'操作進行中',compareQa:'比較／同步頁的主要環境固定為 QA。',storageFailed:'瀏覽器未允許保存 Profile；本頁仍可使用。',unsaved:'連線設定尚未儲存 · 操作已暫停',discardEdit:'修改連線會清除目前載入資料、選取項目與未送出的預覽。要儲存並繼續嗎？'},ja:{orgMissing:'Org 未設定',siteMissing:'Site 未設定',notConfigured:'先に接続を設定してください',needsToken:'BV API token の再入力が必要',notTested:'token 入力済み · 未検証',connected:'接続テスト成功',busy:'操作中のため環境・Profile を切り替えられません。',notReady:'組織/API設定で正しい環境 URL・Org ID・BV API token を保存してください。',discard:'Profile を切り替えると、未保存の設定・読み込み済みデータ・選択・未送信のプレビューを消去します。続行しますか？',saved:'秘密でない Profile 設定を保存しました。token はこのページにのみ保持します。',invalid:'Profile と Base URL の環境が一致しません。QA は既存 QA URL または承認済み QA BlendVision ドメイン、Production は既存正式 URL を使用してください。',newTitle:'接続 Profile を追加',name:'名称',env:'環境',cancel:'キャンセル',create:'作成して接続を設定',setupNext:'まず名称と環境を指定します。作成後、この Profile の Base URL・Org ID・API token の入力へ進みます。',setupMissing:'{0} を入力して Profile を保存し、接続をテストしてください。',setupSaved:'接続設定を保存しました。「保存済みの接続をテスト」へ進めます。',setupReady:'接続テストが成功しました。この Profile を利用できます。',nameRequired:'Profile 名を入力してください。',comparison:'QA／Production 比較',advanced:'Prod → QA 詳細同期',protected:'操作ごとに二段階確認',qaAllowed:'QA 承認済み',notLoaded:'この環境のデータは未読み込み',localOnly:'Profile はこのブラウザだけに保存します。SSO のクラウドアカウントではありません。',operation:'操作中',compareQa:'比較／同期のメイン環境は QA 固定です。',storageFailed:'ブラウザで保存できませんが、このページ内では利用できます。',unsaved:'接続設定が未保存です・操作を一時停止中',discardEdit:'接続を変更すると読み込み済みデータ・選択・未送信のプレビューを消去します。保存して続行しますか？'}};
  Object.assign(uiText.zh,{writeTitle:'寫入與 token 保護',prodScope:'Production 可寫入；每次指令需核對環境並輸入 Org ID 二次確認。',urlMismatch:'環境不符',urlMissing:'URL 未設定'});Object.assign(uiText.ja,{writeTitle:'書き込み・token の保護',prodScope:'Production は書き込み可能です。操作ごとに環境を確認し、Org ID を入力して二度目の確認を行います。',urlMismatch:'環境が不一致',urlMissing:'URL 未設定'});
  const contextText={
    zh:{target:'目前操作組織',unknown:'未指定組織',profile:'Org 名（自行填寫）',org:'Org ID',site:'CPM Site ID',missing:'尚未輸入／設定',api:'有效 API Base URL',token:'BV API token（本頁需重新輸入）',siteOptional:'CPM Site ID 未設定；使用 CPM／比較前必填',draft:'連線修改尚未儲存；上方仍顯示原組織，操作已暫停。',verify:'Org 名請填 One 裡的組織名；本工具不自動驗證，請用下方 Org ID 核對目標。',prod:'Production 寫入 · 每次雙重確認',qa:'QA 寫入未確認',qaAllowed:'QA 寫入已確認',compare:'比較兩端（Production 僅供讀取）',notSet:'未設定',edit:'組織/API設定'},
    ja:{target:'現在の操作対象組織',unknown:'組織未指定',profile:'Org 名（入力した名前）',org:'Org ID',site:'CPM Site ID',missing:'未入力／未設定',api:'有効な API Base URL',token:'BV API token（このページで再入力が必要）',siteOptional:'CPM Site ID 未設定。CPM／比較の利用前に入力してください。',draft:'接続の変更が未保存です。上には保存済みの組織を表示し、操作を一時停止しています。',verify:'Org 名は One 内の組織名を入力します。API で自動確認した名前ではありません。下の Org ID で対象を確認してください。',prod:'Production 書き込み · 操作ごとに二段階確認',qa:'QA 書き込み未承認',qaAllowed:'QA 書き込み承認済み',compare:'比較の両接続（Production は読み取り専用）',notSet:'未設定',edit:'組織・API設定'}
  };
  const $=id=>document.getElementById(id), language=()=>currentLang==='ja'?'ja':'zh', L=key=>uiText[language()][key];
  function text(id,value){const el=$(id);if(el&&el.textContent!==String(value))el.textContent=String(value);}
  let storage;try{storage=global.localStorage;}catch{storage={getItem:()=>null,setItem:()=>{throw Error('storage');}};}
  let model=M.read(storage), busy=0, page='home', advanced=false, connected=false, loadedVods=false, loadedSubs=false;
  let connectionFailure='';let errorCounter=0;const tokens=new Map();const nativeToast=global.toast,nativeShowPage=global.showPage,nativeSetLang=global.setLang,nativeSaveSettings=global.saveSettings,nativeConfirm=global.confirm.bind(global),nativeAlert=global.alert.bind(global);
  function redact(value){let result=String(value??'');for(const secret of tokens.values())if(secret.length>=12)result=result.split(secret).join('[token]');return result;}
  global.toast=(message,type)=>{if(type==='error'){errorCounter++;connected=false;}return nativeToast(legacy.translate(redact(message),language()),type);};
  global.confirm=message=>nativeConfirm(legacy.translate(redact(message),language()));
  global.alert=message=>nativeAlert(legacy.translate(redact(message),language()));
  function current(){return model.profiles.find(p=>p.id===model.activeId)||model.profiles[0];}
  function draftChanged(){const p=current();return [['s-base-url',p.baseUrl],['s-org-id',p.orgId],['s-site-id',p.siteId],['s-lang',p.subtitleLang],['s-token',tokens.get(p.id)||'']].some(([id,value])=>$(id)&&$(id).value.trim()!==value);}
  function ready(){const p=current();return M.valid(p)&&!!p.orgId&&!!tokens.get(p.id)&&!draftChanged();}
  function connectionLabel(){const p=current();return connectionFailure||(draftChanged()?L('unsaved'):!M.valid(p)||!p.orgId?L('notConfigured'):!tokens.get(p.id)?L('needsToken'):connected?L('connected'):L('notTested'));}
  function persist(){try{model=M.write(storage,model);}catch{global.toast(L('storageFailed'),'info');}}
  function replaceProfile(profile){model.profiles=model.profiles.map(p=>p.id===profile.id?profile:p);}
  function hasData(){return (typeof vodsData!=='undefined'&&vodsData.length)||(typeof subVodsData!=='undefined'&&subVodsData.length)||(typeof compareData!=='undefined'&&compareData.length)||(typeof cpmVodData!=='undefined'&&cpmVodData.length)||(typeof programListData!=='undefined'&&programListData.length)||(typeof quizVodsAll!=='undefined'&&quizVodsAll.length)||(typeof programImportData!=='undefined'&&programImportData.length)||(typeof quizImportData!=='undefined'&&quizImportData.length)||(typeof outlineImportData!=='undefined'&&outlineImportData)||(typeof outlineData!=='undefined'&&outlineData)||(typeof batchSubFiles!=='undefined'&&batchSubFiles.length)||(typeof certBatchRows!=='undefined'&&certBatchRows.length)||(typeof thumbFiles!=='undefined'&&thumbFiles.length)||(typeof subVodFile!=='undefined'&&subVodFile)||(typeof prodArrPreviewData!=='undefined'&&prodArrPreviewData.length)||(typeof reencodeTargets!=='undefined'&&reencodeTargets.length)||Array.from(document.querySelectorAll('.page input[type=file]')).some(el=>el.files?.length);}
  function clearData(){
    $('force-sum-dialog')?.remove();
    if(typeof vodsData!=='undefined')vodsData=[];if(typeof subVodsData!=='undefined')subVodsData=[];if(typeof compareData!=='undefined')compareData=[];
    if(typeof cpmVodData!=='undefined')cpmVodData=[];if(typeof programListData!=='undefined')programListData=[];if(typeof quizVodsAll!=='undefined')quizVodsAll=[];if(typeof quizVodsFiltered!=='undefined')quizVodsFiltered=[];
    if(typeof prodArrPreviewData!=='undefined')prodArrPreviewData=[];if(typeof vodMatchNoVod!=='undefined')vodMatchNoVod=[];if(typeof vodMatchNeedCpm!=='undefined')vodMatchNeedCpm=[];
    if(typeof outlineData!=='undefined')outlineData=null;if(typeof outlineImportData!=='undefined')outlineImportData=null;if(typeof quizImportData!=='undefined')quizImportData=[];if(typeof programImportData!=='undefined')programImportData=[];
    if(typeof thumbFiles!=='undefined')thumbFiles=[];if(typeof subVodFile!=='undefined')subVodFile=null;if(typeof subVodId!=='undefined')subVodId='';
    if(typeof batchSubFiles!=='undefined')batchSubFiles=[];if(typeof certBatchRows!=='undefined')certBatchRows=[];if(typeof certImageFiles!=='undefined')certImageFiles={};if(typeof certImageFileNames!=='undefined')certImageFileNames={};if(typeof certCurrentId!=='undefined')certCurrentId='';
    if(typeof sharedCertLogoId!=='undefined')sharedCertLogoId='';if(typeof sharedCertLogoName!=='undefined')sharedCertLogoName='';if(typeof sharedCertBgId!=='undefined')sharedCertBgId='';if(typeof sharedCertBgName!=='undefined')sharedCertBgName='';
    if(typeof vodSearchTimer!=='undefined'&&vodSearchTimer){clearTimeout(vodSearchTimer);vodSearchTimer=null;}if(typeof vodSearchQuery!=='undefined')vodSearchQuery='';
    for(const el of document.querySelectorAll('.page input[type=file],#sub-file-input'))el.value='';
    for(const el of document.querySelectorAll('.page table input[type=checkbox],#vod-check-all,#cpm-vod-check-all,#prog-check-all'))el.checked=false;
    for(const id of ['conn-status','prod-conn-status','filter-status','vod-pagination','compare-status','full-sync-status','step-individual-status','cpm-vod-count','cpm-vod-selected-count','prog-list-count','prog-list-selected-count','quiz-selected-count','quiz-import-preview','outline-preview-list','prog-preview-list','prod-arr-preview-summary','batch-sub-log','sub-file-info','reencode-preview'])text(id,'');
    text('cert-shared-logo-status',I18N[language()].status_unset||'—');text('cert-shared-bg-status',I18N[language()].status_unset||'—');if($('vod-search'))$('vod-search').value='';
    if(typeof reencodeReady!=='undefined')reencodeReady=null;if(typeof reencodeTargets!=='undefined')reencodeTargets=[];
    if(typeof selectedVodIds!=='undefined')selectedVodIds.clear();if(typeof selectedProgramIds!=='undefined')selectedProgramIds.clear();if(typeof vodPage!=='undefined')vodPage=1;if(typeof vodLastPagination!=='undefined')vodLastPagination={};
    for(const body of document.querySelectorAll('.page table tbody')){body.textContent='';const row=document.createElement('tr'),cell=document.createElement('td');cell.colSpan=20;cell.textContent=L('notLoaded');cell.style.cssText='text-align:center;padding:28px;color:var(--muted)';row.append(cell);body.append(row);}
    for(const el of document.querySelectorAll('.log-box'))el.textContent='';
    for(const id of ['compare-summary','vod-match-result','full-sync-log-card','compare-log-card','quiz-import-card','quiz-import-preview','batch-options','cpm-vod-batch','prog-list-batch','outline-import-preview','prog-preview','prod-arr-preview-card','cert-preview','cert-batch-log-card','batch-sub-zone','batch-sub-list','batch-sub-log','batch-log-card','sub-upload-modal','reencode-modal','cert-modal'])if($(id))$(id).style.display='none';
    loadedVods=false;loadedSubs=false;global.dispatchEvent(new CustomEvent('bv:context'));
  }
  function syncProduction(){
    const prod=model.profiles.find(p=>p.id===model.prodId&&p.env==='prod')||model.profiles.find(p=>p.env==='prod');
    for(const [key,value]of [['prod_token',prod?tokens.get(prod.id)||'':''],['prod_org_id',prod?.orgId||''],['prod_site_id',prod?.siteId||'']])pilot.setConfig(key,value);
  }
  function applyProfile(){
    const p=current();pilot.configureQaWrites(false);
    for(const [key,value]of [['base_url',p.baseUrl||'https://unconfigured.invalid'],['org_id',p.orgId],['site_id',p.siteId],['lang',p.subtitleLang],['token',tokens.get(p.id)||'']])pilot.setConfig(key,value);
    syncProduction();global.loadSettings();
    for(const [id,value]of [['s-base-url',p.baseUrl],['s-token',tokens.get(p.id)||''],['s-org-id',p.orgId],['s-site-id',p.siteId],['s-lang',p.subtitleLang]])if($(id))$(id).value=value;
    for(const [id,key]of [['s-prod-token','prod_token'],['s-prod-org-id','prod_org_id'],['s-prod-site-id','prod_site_id']])if($(id))$(id).value=pilot.config(key);
    if(typeof updateEnvBadge==='function')updateEnvBadge();
  }
  function activate(id,{force=false}={}){
    if(busy){global.toast(L('busy'),'info');return false;}if(id===model.activeId)return true;
    if(!model.profiles.some(p=>p.id===id))return false;
    if(!force&&(hasData()||draftChanged()||$('local-profile-name').value.trim()!==current().name)&&!global.confirm(L('discard')))return false;
    if(global.BVCompletionUI?.beforeContextChange()===false)return false;
    connectionFailure='';model.activeId=id;if(current().env==='prod')model.prodId=id;else model.qaId=id;connected=false;clearData();applyProfile();persist();render();return true;
  }
  function go(name,isAdvanced=false){
    if(busy){global.toast(L('busy'),'info');return;}
    if(name==='subtitles')name='vods';
    const cpmRoute=/^cpm\/(quiz|program|outline|cpmvod)$/.exec(name);if(cpmRoute)name='cpm';
    if(!['home','settings','vods','subtitles','cpm','compare'].includes(name))name='home';
    if(name==='compare'){
      const qa=model.profiles.find(p=>p.id===model.qaId&&p.env==='qa')||model.profiles.find(p=>p.env==='qa');if(!qa){global.toast(L('notReady'),'error');return go('settings');}
      if(current().env!=='qa'&&!activate(qa.id))return;
    }
    page=name;advanced=name==='compare'&&isAdvanced;document.body.dataset.advancedSync=String(advanced);
    if((name==='vods'||name==='subtitles')&&!ready()){
      document.querySelectorAll('.page,.nav-item').forEach(el=>el.classList.remove('active'));$('page-'+name).classList.add('active');
      document.querySelectorAll('.nav-item').forEach(el=>{if(el.getAttribute('onclick')?.includes("'"+name+"'"))el.classList.add('active');});
    }else nativeShowPage(name);
    if(advanced)document.querySelectorAll('.nav-item').forEach(el=>el.classList.remove('active'));
    if(name==='cpm'&&cpmRoute)global.switchTab(cpmRoute[1]);
    const route=advanced?'advanced-sync':name==='settings'?'personal':name==='cpm'?'cpm/'+(global.BVCpmUI?.activeTab()||document.querySelector('#page-cpm .tab-btn.active')?.id.replace('tab-','')||'quiz'):name;global.history.replaceState(null,'','#'+route);render();global.dispatchEvent(new CustomEvent('bv:page',{detail:{page:name}}));
  }
  global.showPage=go;
  global.setLang=function(lang){lang=lang==='ja'?'ja':'zh';try{nativeSetLang(lang);}catch{currentLang=lang;global.applyLang();global.toast(L('storageFailed'),'info');}document.documentElement.lang=lang==='ja'?'ja':'zh-Hant';render();translateControls(document);translateStatus();};
  global.saveSettings=function(){
    if(busy){global.toast(L('busy'),'info');return false;}
    const p=current(),editedName=$('local-profile-name').value.trim()||p.name,candidate=M.capture({...p,name:editedName},{baseUrl:$('s-base-url').value,orgId:$('s-org-id').value,siteId:$('s-site-id').value,subtitleLang:$('s-lang').value});
    if(($('s-base-url').value.trim()&&(!candidate.baseUrl||!M.valid(candidate)))||M.secretLike($('s-org-id').value)||M.secretLike($('s-site-id').value)||M.secretLike(editedName)){global.toast(L('invalid'),'error');return false;}
    const changed=['baseUrl','orgId','siteId','subtitleLang'].some(key=>candidate[key]!==p[key])||$('s-token').value.trim()!==(tokens.get(p.id)||'');
    if(changed&&hasData()&&!global.confirm(L('discardEdit')))return false;
    if(changed&&global.BVCompletionUI?.beforeContextChange()===false)return false;
    connectionFailure='';const requestedQa=$('pilot-qa-confirm')?.checked===true;if(changed)clearData();$('s-base-url').value=candidate.baseUrl;nativeSaveSettings();tokens.set(p.id,pilot.config('token'));replaceProfile(candidate);$('local-profile-name').value=candidate.name;
    if(!candidate.baseUrl)pilot.setConfig('base_url','https://unconfigured.invalid');
    if(candidate.env==='prod')model.prodId=candidate.id;syncProduction();connected=false;persist();render();return !requestedQa||pilot.status().qaConfirmed;
  };
  function renderProfiles(){
    const p=current(),picker=$('local-active-profile'),list=$('local-profile-list');picker.textContent='';list.textContent='';
    for(const profile of model.profiles){
      if(profile.env===p.env){const option=document.createElement('option');option.value=profile.id;option.textContent=profile.name;option.selected=profile.id===p.id;picker.append(option);}
      const chip=document.createElement('button');chip.type='button';chip.className='local-profile-chip'+(profile.id===p.id?' active':'');const badge=document.createElement('small');badge.className=profile.env;badge.textContent=profile.env==='qa'?'QA':'PROD';const label=document.createElement('span');label.textContent=profile.name;chip.append(badge,label);chip.disabled=!!busy;chip.addEventListener('click',()=>{if(activate(profile.id))go('settings');});list.append(chip);
    }
    if($('local-profile-name').dataset.profileId!==p.id){$('local-profile-name').value=p.name;$('local-profile-name').dataset.profileId=p.id;}$('local-profile-environment').value=p.env;$('local-profile-environment').disabled=true;
  }
  const asyncHandlers=[];
  function blockForContext(){
    for(const el of document.querySelectorAll('.page.active'))el.setAttribute('aria-busy',String(!!busy));
    for(const el of document.querySelectorAll('.nav-item')){el.setAttribute('aria-disabled',String(!!busy));if(el.classList.contains('active'))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');}
    const available=ready();
    for(const {name,requiresNetwork,mutating}of asyncHandlers){if(!requiresNetwork)continue;
      for(const el of document.querySelectorAll('[onclick],[onchange]')){
        const handler=(el.getAttribute('onclick')||'')+' '+(el.getAttribute('onchange')||'');if(!new RegExp('\\b'+name+'\\s*\\(').test(handler)||el.tagName!=='BUTTON')continue;
        const syncAction=!!el.closest('.local-sync-only'),needsCpmSite=!!el.closest('#page-cpm')&&name!=='loadQuizVods';const allowed=!busy&&available&&(!needsCpmSite||!!current().siteId)&&(!syncAction||current().env==='qa')&&(!mutating||(current().env==='qa'?pilot.status().qaConfirmed:current().env==='prod'));
        if(!allowed&&!el.disabled){el.disabled=true;el.dataset.localBlocked='1';}else if(allowed&&el.dataset.localBlocked==='1'){el.disabled=false;delete el.dataset.localBlocked;}
      }
    }
    for(const id of ['local-context-setup','local-active-profile','local-new-profile','local-profile-name','local-save-profile-name','s-token','s-org-id','s-site-id','s-base-url','s-lang','s-sum-format','s-sum-type','s-sum-length','local-edit-production']){
      const el=$(id);if(!el)continue;if(busy&&!el.disabled){el.disabled=true;el.dataset.localBusy='1';}else if(!busy&&el.dataset.localBusy==='1'){el.disabled=false;delete el.dataset.localBusy;}
    }
    for(const button of document.querySelectorAll('button[onclick*="saveSettings"]'))button.disabled=!!busy;
    for(const el of document.querySelectorAll('[data-local-cpm-nav],#page-cpm>.tabs button,[data-local-cpm-mode],[data-local-media-nav],[data-local-course-view]'))el.disabled=!!busy;
    global.dispatchEvent(new CustomEvent('bv:state',{detail:{busy:!!busy,configured:ready(),env:current().env,profileId:current().id,siteId:current().siteId,qaConfirmed:pilot.status().qaConfirmed}}));
    if($('pilot-qa-confirm'))$('pilot-qa-confirm').disabled=!!busy||current().env!=='qa';
    $('local-env-qa').disabled=!!busy;$('local-env-prod').disabled=!!busy||page==='compare';$('local-env-prod').title=page==='compare'?L('compareQa'):'';
  }
  function renderCounts(){
    text('local-stat-vods',loadedVods?(typeof vodsData!=='undefined'?vodsData.length:0):'—');text('local-stat-subs',loadedSubs?(typeof subVodsData!=='undefined'?subVodsData.length:0):'—');
    text('local-stat-access',pilot.status().qaConfirmed?L('qaAllowed'):L('protected'));
  }
  function renderTargetContext(){
    const p=current(),words=contextText[language()],context=$('local-target-context'),needsSite=page==='cpm'||page==='compare',missing=[];
    if(!M.valid(p))missing.push(words.api);if(!p.orgId)missing.push(words.org);if(!tokens.get(p.id))missing.push(words.token);if(needsSite&&!p.siteId)missing.push(words.site);
    context.dataset.env=p.env;context.dataset.state=draftChanged()?'draft':missing.length?'missing':'ready';
    text('local-header-target',(p.env==='qa'?'QA':'Production')+' · '+p.name);$('local-header-target').title=words.target+'：'+(p.orgId||words.unknown)+' · '+p.name;
    text('local-target-label',words.target);text('local-target-name',p.name);text('local-target-profile',!p.orgId?words.unknown:words.profile);
    text('local-org-context',words.org+'：'+(p.orgId||words.notSet));text('local-site-context',words.site+'：'+(p.siteId||words.notSet));
    text('local-context-setup',words.edit);$('local-context-setup').disabled=!!busy;
    const notices=[];if(connectionFailure)notices.push(connectionFailure);if(draftChanged())notices.push(words.draft);if(missing.length)notices.push(words.missing+'：'+missing.join(' · '));if(!needsSite&&!p.siteId)notices.push(words.siteOptional);
    notices.push(p.env==='prod'?words.prod:pilot.status().qaConfirmed?words.qaAllowed:words.qa);text('local-context-missing',notices.join(' ｜ '));
    $('local-target-name').title=words.verify;$('local-org-context').title=words.verify;
    const secondary=model.profiles.find(profile=>profile.id===model.prodId&&profile.env==='prod'),comparison=page==='compare';
    $('local-compare-context').hidden=!comparison;
    if(comparison){const prodMissing=[];if(!secondary?.orgId)prodMissing.push(words.org);if(!secondary?.siteId)prodMissing.push(words.site);if(!tokens.get(secondary?.id))prodMissing.push(words.token);if(!secondary||!M.valid(secondary))prodMissing.push(words.api);
      text('local-compare-context',words.compare+'：QA '+p.name+' · Org '+(p.orgId||words.notSet)+' / Site '+(p.siteId||words.notSet)+' ↔ Production '+(secondary?.name||words.notSet)+' · Org '+(secondary?.orgId||words.notSet)+' / Site '+(secondary?.siteId||words.notSet)+(prodMissing.length?' ｜ Production '+words.missing+'：'+prodMissing.join(' · '):''));
    }
  }
  function render(){
    const p=current();document.documentElement.lang=language()==='ja'?'ja':'zh-Hant';
    const titles={home:zh.local_home,settings:zh.local_personal,vods:I18N[language()].nav_media||I18N[language()].nav_vods,subtitles:I18N[language()].nav_media||I18N[language()].nav_subtitles,cpm:I18N[language()].nav_cpm,compare:L('comparison')};
    if(language()==='ja'){titles.home=ja.local_home;titles.settings=ja.local_personal;}
    text('local-page-heading',advanced?L('advanced'):titles[page]);text('local-compare-title',advanced?L('advanced'):L('comparison'));
    const pill=$('local-context-pill');pill.className='local-env-pill'+(p.env==='prod'?' prod':'');text('local-context-pill',p.env==='qa'?'QA':'PRODUCTION · '+L('protected'));
    renderTargetContext();
    text('local-connection-status',connectionLabel());
    text('local-operation-status',busy?L('operation')+'…':'');text('local-stat-env',p.env==='qa'?'QA':'Production');text('local-stat-profile',p.name);
    $('local-env-qa').setAttribute('aria-pressed',String(p.env==='qa'));$('local-env-prod').setAttribute('aria-pressed',String(p.env==='prod'));
    document.querySelector('.local-environment-switch').setAttribute('aria-label',L('env'));$('local-active-profile').setAttribute('aria-label',I18N[language()].local_profile);renderProfiles();renderCounts();blockForContext();pilot.renderStatus();renderProfileGuide();renderTargetContext();
  }
  function renderProfileGuide(){
    const missing=[];if(!$('s-base-url').value.trim())missing.push('API Base URL');if(!$('s-org-id').value.trim())missing.push('Org ID');if(!$('s-token').value.trim())missing.push('API token');
    const message=missing.length?L('setupMissing').replace('{0}',missing.join(language()==='ja'?'・':'、')):draftChanged()?L('unsaved'):connected?L('setupReady'):L('setupSaved');
    text('local-profile-guidance',message);$('local-profile-guidance').dataset.state=missing.length?'setup':draftChanged()?'draft':connected?'connected':'saved';
    const profile=current();$('local-profile-panel').dataset.env=profile.env;$('local-qa-option').hidden=profile.env!=='qa';text('pilot-safety-title',L('writeTitle'));if(profile.env==='prod')text('pilot-safety-status',L('prodScope'));
    const badge=$('env-badge'),url=$('s-base-url').value.trim(),valid=M.valid({...profile,baseUrl:url});badge.dataset.state=valid?profile.env:'invalid';badge.textContent=valid?(profile.env==='qa'?'QA':'Production'):url?L('urlMismatch'):L('urlMissing');badge.style.background=valid?(profile.env==='qa'?'#e5f5ef':'#fff0d8'):'#fff0d8';badge.style.color=valid&&profile.env==='qa'?'#237f69':'#966109';
  }
  function focusConnection(){const field=$('s-org-id').value.trim()?$('s-token'):$('s-org-id');field.focus({preventScroll:true});field.scrollIntoView({block:'nearest',behavior:'auto'});}
  function translateControls(root){
    for(const el of root.querySelectorAll?.('button.btn,option')||[]){
      if(el.closest('#local-active-profile')||el.hasAttribute('data-i18n')||el.querySelector('[data-i18n]'))continue;
      const value=el.textContent.trim(),plain=value.replace(/^[^A-Za-z0-9\u3040-\u30ff\u3400-\u9fff]+/,'');const prefix=value.slice(0,value.length-plain.length),translated=legacy.translate(plain,language());
      if(translated!==plain)el.textContent=prefix+translated;
    }
  }
  function translateStatus(){
    for(const el of document.querySelectorAll('#conn-status,#prod-conn-status,#filter-status,#quiz-total-preview,#quiz-selected-count,#vod-pagination>span,.page tbody td[colspan],#quiz-vod-list>div')){const source=el.textContent.trim(),value=legacy.translate(source,language());if(value!==source)el.textContent=value;}
    for(const el of document.querySelectorAll('[data-i18n-title]')){const value=I18N[language()][el.getAttribute('data-i18n-title')];if(value&&el.title!==value)el.title=value;}
  }
  function productionScope(name,args){
    const action=document.activeElement?.closest?.('button');
    const label=(action?.textContent||action?.title||name).trim().slice(0,160);
    const ids=[];if(/cert/i.test(name)&&typeof certCurrentId!=='undefined'&&certCurrentId)ids.push(certCurrentId);for(const value of args||[])if(typeof value==='string'&&value.length<200&&!value.includes('Bearer'))ids.push(value);
    if(typeof selectedVodIds!=='undefined')ids.push(...selectedVodIds);
    if(typeof selectedProgramIds!=='undefined')ids.push(...selectedProgramIds);
    for(const el of document.querySelectorAll('#page-cpm input[type=checkbox]:checked'))if(el.value&&el.value!=='on')ids.push(el.value);
    const unique=[...new Set(ids)].filter(value=>value!==pilot.config('token')&&value!==pilot.config('prod_token'));
    let previews=[];if(/import/i.test(name)){
      if(typeof programImportData!=='undefined'&&Array.isArray(programImportData))previews.push('Program: '+programImportData.length);
      if(typeof quizImportData!=='undefined'&&Array.isArray(quizImportData))previews.push('Quiz: '+quizImportData.length);
    }
    if(name==='deleteSelectedVods')previews.push(language()==='ja'?'削除できない場合は紐づく CPM コンテンツも削除して再試行します':'影片無法直接刪除時，也會嘗試刪除對應 CPM 授權內容再重試');
    return {action:label,targets:unique.length?unique.length+' ID(s): '+unique.slice(0,100).join(', ')+(unique.length>100?' …':'')+(previews.length?' · '+previews.join(' · '):''):previews.join(' · ')|| (language()==='ja'?'今回のフォーム／プレビュー。内容を元画面で確認してください。':'本次表單／預覽，請先在原頁核對內容。')};
  }
  function installAsyncGuards(){
    // Include dynamically rendered handlers and detached detail requests, not just initial buttons.
    const originals=new Map();for(const script of document.querySelectorAll('script:not([src])'))for(const match of script.textContent.matchAll(/\basync\s+function\s+([A-Za-z_$][\w$]*)\s*\(/g)){const name=match[1];if(typeof global[name]==='function')originals.set(name,global[name]);}
    // These classifications are UI hints only. The fetch guard still enforces all write permissions, including POST :fetch calls.
    const metadata=new Map();for(const [name,original]of originals){const source=original.toString(),writeSource=source.replace(/\bbvPost\s*\(\s*`\/bv\/cms\/v1\/library\/files\/\$\{[^}]+\}:download`/g,'readDownload(').replace(/\bbvPost\s*\(\s*['"][^'"]*:fetch['"]/g,'readFetch(');metadata.set(name,{name,source,requiresNetwork:/\b(fetch|bvGet|bvPost|bvPut|bvDel|bvReq|cpmGet|cpmPost|cpmPut|cpmReq|performTask)\s*\(/.test(source),mutating:/\b(bvPost|bvPut|bvDel|cpmPost|cpmPut)\s*\(|\b(?:bvReq|cpmReq)\s*\(\s*['"](?:POST|PUT|PATCH|DELETE)['"]|method\s*:\s*['"](?:POST|PUT|PATCH|DELETE)['"]/i.test(writeSource)});}
    let changed=true;while(changed){changed=false;for(const meta of metadata.values())for(const child of metadata.values()){if(child.name===meta.name||!new RegExp('\\b'+child.name+'\\s*\\(').test(meta.source))continue;for(const key of ['requiresNetwork','mutating'])if(child[key]&&!meta[key]){meta[key]=true;changed=true;}}}
    for(const [name,original]of originals){const meta=metadata.get(name);asyncHandlers.push(meta);
      global[name]=async function(...args){
        if(meta.requiresNetwork&&!ready()){if(name==='bvReq'||name==='cpmReq')throw new Error(L('notReady'));global.toast(L('notReady'),'error');return;}
        if(meta.mutating&&current().env==='qa'&&!pilot.status().qaConfirmed){global.toast(L('protected'),'error');return;}
        if(meta.mutating)global.BVCompletionUI?.beforeMutation();
        busy++;blockForContext();text('local-operation-status',L('operation')+'…');
        const errorsBefore=errorCounter;try{const result=await (meta.mutating&&current().env==='prod'&&!pilot.status().productionCommandAuthorized?pilot.withProductionWrite(productionScope(name,args),()=>original.apply(this,args)):original.apply(this,args));if(name==='loadVods'&&errorCounter===errorsBefore)loadedVods=true;if(name==='loadSubVods'&&errorCounter===errorsBefore)loadedSubs=true;if(name==='testConnection'){connected=/^✅/.test($('conn-status')?.textContent||'');const raw=$('conn-status')?.textContent||'';connectionFailure='';if(!connected&&/Failed to fetch|Load failed|NetworkError/i.test(raw)){connectionFailure=language()==='ja'?'QA / Production 接続失敗：HTTPS 証明書・ネットワーク・CORS を確認してください（Token の認証結果ではありません）。':'QA／Production 連線失敗：請檢查 HTTPS 憑證、網路與 CORS；這不是 token 認證結果。';text('conn-status','❌ '+connectionFailure);}}return result;}
        catch(error){if(error.name==='ProductionWriteCancelled'){global.toast(error.message,'info');return false;}errorCounter++;connected=false;throw error;}
        finally{busy=Math.max(0,busy-1);renderCounts();blockForContext();text('local-operation-status',busy?L('operation')+'…':'');text('local-connection-status',connectionLabel());translateControls(document);translateStatus();renderProfileGuide();renderTargetContext();}
      };
    }
  }
  // Presentation workflows share the same context lock as all native operations.
  Object.defineProperty(global,'BVLocalOperations',{value:Object.freeze({run:async(callback,{write=false,scope=null}={})=>{
    if(busy){global.toast(L('busy'),'info');return false;}
    if(!ready()){global.toast(L('notReady'),'error');return false;}
    if(write&&current().env==='qa'&&!pilot.status().qaConfirmed){global.toast(L('protected'),'error');return false;}
    if(write)global.BVCompletionUI?.beforeMutation();
    busy++;render();
    try{return await (write&&current().env==='prod'&&!pilot.status().productionCommandAuthorized?pilot.withProductionWrite(scope||productionScope('指令 / 操作',[]),callback):callback());}
    finally{busy=Math.max(0,busy-1);render();}
  }}),writable:false});
  function createProfileModal(){
    const modal=document.createElement('div');modal.id='local-profile-modal';modal.className='modal-bg';modal.style.display='none';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','local-new-title');
    modal.innerHTML='<form class="modal" id="local-new-form" style="width:430px;max-width:94vw"><div class="modal-title" id="local-new-title"></div><div class="form-group"><label id="local-new-name-label" for="local-new-name"></label><input id="local-new-name" maxlength="100" autocomplete="off" required></div><div class="form-group" style="margin-top:15px"><label id="local-new-env-label" for="local-new-env"></label><select id="local-new-env"><option value="qa">QA</option><option value="prod">Production</option></select></div><p id="local-new-note" class="local-help" style="margin:15px 0"></p><div class="btn-row"><button type="submit" class="btn btn-primary" id="local-create-profile"></button><button type="button" class="btn btn-secondary" id="local-cancel-new"></button></div></form>';
    document.body.append(modal);
    $('local-new-profile').addEventListener('click',()=>{if(busy)return;text('local-new-title',L('newTitle'));text('local-new-name-label',L('name'));text('local-new-env-label',L('env'));text('local-new-note',L('setupNext'));text('local-create-profile',L('create'));text('local-cancel-new',L('cancel'));$('local-new-name').value='';$('local-new-env').value=current().env;modal.style.display='flex';$('local-new-name').focus();});
    const close=()=>{if(modal.style.display==='none')return;modal.style.display='none';$('local-new-profile').focus();};$('local-cancel-new').addEventListener('click',close);modal.addEventListener('click',e=>{if(e.target===modal)close();});document.addEventListener('keydown',e=>{if(modal.style.display==='none')return;if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const controls=Array.from(modal.querySelectorAll('input,select,button')).filter(el=>!el.disabled),first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
    $('local-new-form').addEventListener('submit',event=>{event.preventDefault();if(busy)return;const name=$('local-new-name').value.trim(),env=$('local-new-env').value;if(!name||M.secretLike(name)){global.toast(L('nameRequired'),'error');return;}
      if((hasData()||draftChanged()||$('local-profile-name').value.trim()!==current().name)&&!global.confirm(L('discard')))return;
      const id=global.crypto?.randomUUID?.()||'profile-'+Date.now()+'-'+Math.random().toString(36).slice(2);const profile=M.sanitize({id,name,env,baseUrl:env==='qa'?M.QA_URL:M.PROD_URL,orgId:'',siteId:'',subtitleLang:'ja-JP'});model.profiles.push(profile);close();activate(id,{force:true});go('settings');focusConnection();
    });
  }
  function installCertificateDialog(){
    const dialog=$('cert-modal'),panel=dialog?.querySelector('.local-certificate-dialog');if(!panel)return;
    const nativeOpen=global.openCertModal,nativeClose=global.closeCertModal;let opener=null,scrollState='';
    global.openCertModal=function(...args){
      const active=document.activeElement;const result=nativeOpen.apply(this,args);
      if(dialog.style.display==='none')return result;
      if(!opener){opener=active;scrollState=document.body.style.overflow;}
      document.body.style.overflow='hidden';panel.focus({preventScroll:true});return result;
    };
    global.closeCertModal=function(...args){
      const result=nativeClose.apply(this,args);if(opener){document.body.style.overflow=scrollState;const previous=opener;opener=null;if(previous.isConnected)previous.focus({preventScroll:true});}return result;
    };
    dialog.addEventListener('click',event=>{if(event.target===dialog&&!busy)global.closeCertModal();});
    document.addEventListener('keydown',event=>{
      if(dialog.style.display==='none')return;
      if(event.key==='Escape'){event.preventDefault();if(!busy)global.closeCertModal();return;}
      if(event.key!=='Tab')return;
      const controls=[...panel.querySelectorAll('input,select,textarea,button,[tabindex]')].filter(el=>!el.disabled&&el.getClientRects().length&&el.tabIndex>=0),first=controls[0],last=controls[controls.length-1];
      if(!first){event.preventDefault();panel.focus();return;}
      if(event.shiftKey&&(document.activeElement===first||document.activeElement===panel)){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&(document.activeElement===last||document.activeElement===panel)){event.preventDefault();first.focus();}
    });
    global.addEventListener('bv:context',()=>{if(opener||dialog.style.display!=='none')global.closeCertModal();});
  }
  function installNetworkNotice(){
    const notice=document.createElement('details');notice.id='local-qa-network-note';notice.className='local-qa-network-note';const summary=document.createElement('summary'),body=document.createElement('p'),candidate=document.createElement('code'),button=document.createElement('button');button.id='local-use-qa-candidate';button.type='button';button.className='btn btn-secondary btn-xs';candidate.textContent=M.QA_URL;
    notice.append(summary,body,candidate,button);$('s-base-url').closest('.form-group').append(notice);
    const setText=(element,value)=>{if(element.textContent!==value)element.textContent=value;};
    function update(){setText(summary,language()==='ja'?'QA API 接続先について':'QA API 位址與連線說明');setText(body,language()==='ja'?'確認済みの QA API 接続先は下記 URL です。新規 Profile はこの URL を使用し、保存済み QA Profile の旧標準 URL だけを更新します。独自の QA URL と Production は変更しません。Token／組織の接続は別途テストしてください。「Failed to fetch」だけでは証明書・ネットワーク・CORS の原因を特定できません。':'已確認的 QA API 位址如下。新增 Profile 預設使用此位址；已保存的 QA Profile 只更新舊標準網址，不改自訂 QA 網址或 Production。token／組織連線需另行測試；僅憑「Failed to fetch」無法判定是憑證、網路或 CORS 問題。');setText(button,language()==='ja'?'標準 QA URL を入力（保存前は接続しません）':'填入標準 QA 網址（儲存前不會連線）');button.disabled=!!busy||current().env!=='qa';}
    button.addEventListener('click',()=>{if(busy||current().env!=='qa')return;$('s-base-url').value=M.QA_URL;$('s-base-url').dispatchEvent(new Event('input',{bubbles:true}));});
    global.addEventListener('bv:state',update);const observer=new MutationObserver(update);observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});update();
  }
  function boot(){
    installAsyncGuards();createProfileModal();installCertificateDialog();
    for(const id of ['s-prod-token','s-prod-org-id','s-prod-site-id'])if($(id))$(id).readOnly=true;
    $('local-active-profile').addEventListener('change',event=>{if(!activate(event.target.value))renderProfiles();});
    for(const [id,env]of [['local-env-qa','qa'],['local-env-prod','prod']])$(id).addEventListener('click',()=>{const p=model.profiles.find(p=>p.id===(env==='qa'?model.qaId:model.prodId)&&p.env===env)||model.profiles.find(p=>p.env===env);if(p)activate(p.id);else $('local-new-profile').click();});
    $('pilot-qa-confirm').addEventListener('change',()=>{renderProfileGuide();blockForContext();});
    $('local-edit-production').addEventListener('click',()=>{const prod=model.profiles.find(p=>p.id===model.prodId&&p.env==='prod')||model.profiles.find(p=>p.env==='prod');if(prod&&activate(prod.id)){go('settings');focusConnection();}});
    $('local-open-sync').addEventListener('click',()=>go('compare',true));$('local-back-compare').addEventListener('click',()=>go('compare',false));
    $('pilot-clear-tokens').addEventListener('click',()=>{global.BVCompletionUI?.connectionEdited();tokens.clear();connected=false;render();});
    global.addEventListener('pagehide',()=>tokens.clear());
    global.addEventListener('pageshow',event=>{if(event.persisted){connected=false;clearData();applyProfile();render();}});
    for(const id of ['s-token','s-base-url','s-org-id','s-site-id','s-lang'])$(id)?.addEventListener('input',()=>{global.BVCompletionUI?.connectionEdited();pilot.configureQaWrites(false);text('local-connection-status',connectionLabel());blockForContext();renderCounts();renderProfileGuide();renderTargetContext();});
    global.addEventListener('bv:media-ready',render);
    installNetworkNotice();
    persist();applyProfile();global.applyLang();
    function route(){const route=global.location.hash.slice(1);go(route==='advanced-sync'?'compare':route==='personal'?'settings':route||'home',route==='advanced-sync');}
    global.addEventListener('hashchange',route);route();translateControls(document);translateStatus();
    for(const label of document.querySelectorAll('.form-group>label')){const control=label.parentElement.querySelector('input[id],select[id],textarea[id]');if(control&&!label.htmlFor)label.htmlFor=control.id;}
    for(const el of document.querySelectorAll('.nav-item')){el.setAttribute('role','button');el.tabIndex=0;el.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();el.click();}});}
    for(const id of ['local-connection-status','local-operation-status']){const el=$(id);el.setAttribute('role','status');el.setAttribute('aria-live','polite');}
    if(global.MutationObserver){const observer=new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)translateControls(node);translateControls(document);translateStatus();renderCounts();blockForContext();});observer.observe(document.body,{childList:true,subtree:true});}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window);
