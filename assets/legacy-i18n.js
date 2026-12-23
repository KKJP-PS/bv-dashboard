/* Exact UI-message localization. Data, CSV schema, API payloads and handler code are not translated. */
(function(global,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else global.BVLegacyI18n=api;})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const records = [
  {
    "source": "設定ページで Prod Token と Prod Site ID を入力してください",
    "kind": "toast",
    "zh": "請在個人設定輸入 Production token 與 Site ID。",
    "ja": "設定ページで Prod Token と Prod Site ID を入力してください"
  },
  {
    "source": "設定ページで QA Site ID を入力してください",
    "kind": "toast",
    "zh": "請在個人設定輸入 QA Site ID。",
    "ja": "設定ページで QA Site ID を入力してください"
  },
  {
    "source": "設定ページで Prod/QA の Token と Site ID を確認してください",
    "kind": "toast",
    "zh": "請在個人設定確認 Production／QA 的 token 與 Site ID。",
    "ja": "設定ページで Prod/QA の Token と Site ID を確認してください"
  },
  {
    "source": "Prod → QA 全同期を実行します。\n② CPM VOD追加 → ③ Program作成 → ④ Arrangement補完 → ⑤ Outline同期\nよろしいですか？",
    "kind": "confirm",
    "zh": "即將執行 Prod → QA 全同步。\n② 新增 CPM VOD → ③ 建立 Program → ④ 補齊 Arrangement → ⑤ 同步 Outline\n確定要繼續嗎？",
    "ja": "Prod → QA 全同期を実行します。\n② CPM VOD追加 → ③ Program作成 → ④ Arrangement補完 → ⑤ Outline同期\nよろしいですか？"
  },
  {
    "source": "❌ 設定の Base URL が Prod になっています！QA に切り替えてから実行してください。",
    "kind": "toast",
    "zh": "❌ 目前 Base URL 是 Production。請切換到 QA 後再執行。",
    "ja": "❌ 設定の Base URL が Prod になっています！QA に切り替えてから実行してください。"
  },
  {
    "source": "Outline が見つかりません",
    "kind": "toast",
    "zh": "找不到 Outline。",
    "ja": "Outline が見つかりません"
  },
  {
    "source": "missing content がありません",
    "kind": "toast",
    "zh": "沒有缺少的 Content。",
    "ja": "missing content がありません"
  },
  {
    "source": "該当なし",
    "kind": "toast",
    "zh": "沒有符合的項目。",
    "ja": "該当なし"
  },
  {
    "source": "Site ID が設定されていません",
    "kind": "toast",
    "zh": "尚未設定 Site ID。",
    "ja": "Site ID が設定されていません"
  },
  {
    "source": "CPM 未登録の VOD はありません",
    "kind": "toast",
    "zh": "沒有尚未加入 CPM 的 VOD。",
    "ja": "CPM 未登録の VOD はありません"
  },
  {
    "source": "CPM 未登録の {0}件 を CPM に追加します。よろしいですか？",
    "kind": "confirm",
    "zh": "即將把 {0} 筆尚未加入 CPM 的項目新增至 CPM。確定要繼續嗎？",
    "ja": "CPM 未登録の {0}件 を CPM に追加します。よろしいですか？"
  },
  {
    "source": "先に比較を実行してください",
    "kind": "toast",
    "zh": "請先執行比較。",
    "ja": "先に比較を実行してください"
  },
  {
    "source": "CSV ダウンロード完了",
    "kind": "toast",
    "zh": "CSV 下載完成。",
    "ja": "CSV ダウンロード完了"
  },
  {
    "source": "未存在の Content はありません ✅",
    "kind": "toast",
    "zh": "沒有缺少的 Content ✅",
    "ja": "未存在の Content はありません ✅"
  },
  {
    "source": "未存在 {0}件 CSV ダウンロード完了",
    "kind": "toast",
    "zh": "已下載 {0} 筆缺少項目的 CSV。",
    "ja": "未存在 {0}件 CSV ダウンロード完了"
  },
  {
    "source": "完了済み字幕がありません",
    "kind": "toast",
    "zh": "沒有已完成的字幕。",
    "ja": "完了済み字幕がありません"
  },
  {
    "source": "語言を選択してください",
    "kind": "toast",
    "zh": "請選擇語言。",
    "ja": "言語を選択してください"
  },
  {
    "source": "要約トリガー完了",
    "kind": "toast",
    "zh": "已送出摘要生成要求。",
    "ja": "要約トリガー完了"
  },
  {
    "source": "名前を変更しました",
    "kind": "toast",
    "zh": "名稱已更新。",
    "ja": "名前を変更しました"
  },
  {
    "source": "CSVをダウンロードしました",
    "kind": "toast",
    "zh": "CSV 已下載。",
    "ja": "CSVをダウンロードしました"
  },
  {
    "source": "CSVに id,name 列が必要です",
    "kind": "toast",
    "zh": "CSV 必須包含 id、name 欄位。",
    "ja": "CSVに id,name 列が必要です"
  },
  {
    "source": "データがありません",
    "kind": "toast",
    "zh": "沒有資料。",
    "ja": "データがありません"
  },
  {
    "source": "動画を選択してください",
    "kind": "toast",
    "zh": "請選擇影片。",
    "ja": "動画を選択してください"
  },
  {
    "source": "実行内容を選択してください",
    "kind": "toast",
    "zh": "請選擇要執行的操作。",
    "ja": "実行内容を選択してください"
  },
  {
    "source": "JSZip が読み込まれていません",
    "kind": "toast",
    "zh": "JSZip 尚未載入。",
    "ja": "JSZip が読み込まれていません"
  },
  {
    "source": "字幕ZIPをダウンロードしました",
    "kind": "toast",
    "zh": "字幕 ZIP 已下載。",
    "ja": "字幕ZIPをダウンロードしました"
  },
  {
    "source": "動画とファイルを選択してください",
    "kind": "toast",
    "zh": "請選擇影片與檔案。",
    "ja": "動画とファイルを選択してください"
  },
  {
    "source": "字幕をアップロードしました",
    "kind": "toast",
    "zh": "字幕已上傳。",
    "ja": "字幕をアップロードしました"
  },
  {
    "source": "設定ページで Prod Token と Prod Site ID を確認してください",
    "kind": "toast",
    "zh": "請在個人設定確認 Production token 與 Site ID。",
    "ja": "設定ページで Prod Token と Prod Site ID を確認してください"
  },
  {
    "source": "設定ページで QA Site ID を確認してください",
    "kind": "toast",
    "zh": "請在個人設定確認 QA Site ID。",
    "ja": "設定ページで QA Site ID を確認してください"
  },
  {
    "source": "Prod Outline が取得できませんでした",
    "kind": "toast",
    "zh": "無法取得 Production Outline。",
    "ja": "Prod Outline が取得できませんでした"
  },
  {
    "source": "CSV ダウンロード完了（✅{0}件 / ⚠️{1}件未マッチ）",
    "kind": "toast",
    "zh": "CSV 下載完成（✅ {0} 筆／⚠️ {1} 筆未符合）。",
    "ja": "CSV ダウンロード完了（✅{0}件 / ⚠️{1}件未マッチ）"
  },
  {
    "source": "{0}行読み込みました",
    "kind": "toast",
    "zh": "已載入 {0} 列。",
    "ja": "{0}行読み込みました"
  },
  {
    "source": "CPM Site ID が設定されていません",
    "kind": "toast",
    "zh": "尚未設定 CPM Site ID。",
    "ja": "CPM Site ID が設定されていません"
  },
  {
    "source": "✅ CPM に追加（{0}）",
    "kind": "toast",
    "zh": "✅ 已加入 CPM（{0}）。",
    "ja": "✅ CPM に追加（{0}）"
  },
  {
    "source": "先に VOD 一覧を読み込んでください",
    "kind": "toast",
    "zh": "請先載入 VOD 清單。",
    "ja": "先に VOD 一覧を読み込んでください"
  },
  {
    "source": "✅ {0}に変更",
    "kind": "toast",
    "zh": "✅ 已變更為 {0}。",
    "ja": "✅ {0}に変更"
  },
  {
    "source": "{0}件を CPM から削除しますか？",
    "kind": "confirm",
    "zh": "確定要從 CPM 刪除 {0} 筆項目嗎？",
    "ja": "{0}件を CPM から削除しますか？"
  },
  {
    "source": "プレビュー完了",
    "kind": "toast",
    "zh": "預覽完成。",
    "ja": "プレビュー完了"
  },
  {
    "source": "先にプレビューを実行してください",
    "kind": "toast",
    "zh": "請先執行預覽。",
    "ja": "先にプレビューを実行してください"
  },
  {
    "source": "✅ {0} 証明書設定を保存しました",
    "kind": "toast",
    "zh": "✅ {0} 的證書設定已儲存。",
    "ja": "✅ {0} 証明書設定を保存しました"
  },
  {
    "source": "選択してください",
    "kind": "toast",
    "zh": "請選擇項目。",
    "ja": "選択してください"
  },
  {
    "source": "「{0}」を削除しますか？",
    "kind": "confirm",
    "zh": "確定要刪除「{0}」嗎？",
    "ja": "「{0}」を削除しますか？"
  },
  {
    "source": "{0}件の Program を削除します。\n{1}{2}\n\nよろしいですか？",
    "kind": "confirm",
    "zh": "即將刪除 {0} 筆 Program。\n{1}{2}\n\n確定要繼續嗎？",
    "ja": "{0}件の Program を削除します。\n{1}{2}\n\nよろしいですか？"
  },
  {
    "source": "CSV の列が不正です",
    "kind": "toast",
    "zh": "CSV 欄位不正確。",
    "ja": "CSV の列が不正です"
  },
  {
    "source": "title 上書き完了：{0}件",
    "kind": "toast",
    "zh": "已更新 {0} 筆 title。",
    "ja": "title 上書き完了：{0}件"
  },
  {
    "source": "Quiz が見つかりません",
    "kind": "toast",
    "zh": "找不到 Quiz。",
    "ja": "Quiz が見つかりません"
  },
  {
    "source": "{0}件読み込みました",
    "kind": "toast",
    "zh": "已載入 {0} 筆。",
    "ja": "{0}件読み込みました"
  },
  {
    "source": "Quiz名を入力してください",
    "kind": "toast",
    "zh": "請輸入 Quiz 名稱。",
    "ja": "Quiz名を入力してください"
  },
  {
    "source": "設定ページで CPM Site ID を入力してください",
    "kind": "toast",
    "zh": "請在個人設定輸入 CPM Site ID。",
    "ja": "設定ページで CPM Site ID を入力してください"
  },
  {
    "source": "CPM VOD が見つかりません",
    "kind": "toast",
    "zh": "找不到 CPM VOD。",
    "ja": "CPM VOD が見つかりません"
  },
  {
    "source": "Program が見つかりません",
    "kind": "toast",
    "zh": "找不到 Program。",
    "ja": "Program が見つかりません"
  },
  {
    "source": "CPM コンテンツ一覧を取得中...",
    "kind": "toast",
    "zh": "正在取得 CPM 內容清單…",
    "ja": "CPM コンテンツ一覧を取得中..."
  },
  {
    "source": "テンプレートをダウンロードしました",
    "kind": "toast",
    "zh": "範本已下載。",
    "ja": "テンプレートをダウンロードしました"
  },
  {
    "source": "{0}件読み込みました（arrangements CSV）",
    "kind": "toast",
    "zh": "已載入 {0} 筆（arrangements CSV）。",
    "ja": "{0}件読み込みました（arrangements CSV）"
  },
  {
    "source": "{0}件読み込みました（{1}CSV）",
    "kind": "toast",
    "zh": "已載入 {0} 筆（{1} CSV）。",
    "ja": "{0}件読み込みました（{1}CSV）"
  },
  {
    "source": "Programインポート完了",
    "kind": "toast",
    "zh": "Program 匯入完成。",
    "ja": "Programインポート完了"
  },
  {
    "source": "ダウンロードできる縮圖がありません",
    "kind": "toast",
    "zh": "沒有可下載的縮圖。",
    "ja": "ダウンロードできるサムネイルがありません"
  },
  {
    "source": "縮圖 ZIP ダウンロード完了：{0}件",
    "kind": "toast",
    "zh": "縮圖 ZIP 下載完成：{0} 筆。",
    "ja": "サムネイル ZIP ダウンロード完了：{0}件"
  },
  {
    "source": "Programを選択してください",
    "kind": "toast",
    "zh": "請選擇 Program。",
    "ja": "Programを選択してください"
  },
  {
    "source": "Thumbnailアップロード完了",
    "kind": "toast",
    "zh": "縮圖上傳完成。",
    "ja": "Thumbnailアップロード完了"
  },
  {
    "source": "テンプレート一覧を取得中...",
    "kind": "toast",
    "zh": "正在取得範本清單…",
    "ja": "テンプレート一覧を取得中..."
  },
  {
    "source": "テンプレート {0}件 CSV ダウンロード完了",
    "kind": "toast",
    "zh": "已下載 {0} 筆範本 CSV。",
    "ja": "テンプレート {0}件 CSV ダウンロード完了"
  },
  {
    "source": "先に「🔄 読み込み」でProgram一覧を取得してください",
    "kind": "toast",
    "zh": "請先按「🔄 載入」取得 Program 清單。",
    "ja": "先に「🔄 読み込み」でProgram一覧を取得してください"
  },
  {
    "source": "テンプレート取得に失敗しました",
    "kind": "toast",
    "zh": "取得範本失敗。",
    "ja": "テンプレート取得に失敗しました"
  },
  {
    "source": "CSVをアップロードしてください",
    "kind": "toast",
    "zh": "請上傳 CSV。",
    "ja": "CSVをアップロードしてください"
  },
  {
    "source": "先に「🔄 Program一覧読み込み」でProgram一覧を取得してください",
    "kind": "toast",
    "zh": "請先按「🔄 載入 Program 清單」取得 Program 清單。",
    "ja": "先に「🔄 Program一覧読み込み」でProgram一覧を取得してください"
  },
  {
    "source": "証明書テンプレート作成完了：{0}件 / 失敗:{1}件",
    "kind": "toast",
    "zh": "證書範本建立完成：{0} 筆／失敗：{1} 筆。",
    "ja": "証明書テンプレート作成完了：{0}件 / 失敗:{1}件"
  },
  {
    "source": "Re-encode を実行中です",
    "kind": "toast",
    "zh": "正在執行重編碼。",
    "ja": "Re-encode を実行中です"
  },
  {
    "source": "先に VOD を選択してください",
    "kind": "toast",
    "zh": "請先選擇 VOD。",
    "ja": "先に VOD を選択してください"
  },
  {
    "source": "有効な Profile Set ID を入力してください",
    "kind": "toast",
    "zh": "請輸入有效的 Profile Set ID。",
    "ja": "有効な Profile Set ID を入力してください"
  },
  {
    "source": "設定変更後は再検証してください",
    "kind": "toast",
    "zh": "設定變更後請重新驗證。",
    "ja": "設定変更後は再検証してください"
  },
  {
    "source": "削除",
    "zh": "刪除",
    "ja": "削除"
  },
  {
    "source": "ダウンロード",
    "zh": "下載",
    "ja": "ダウンロード"
  },
  {
    "source": "閉じる",
    "zh": "關閉",
    "ja": "閉じる"
  },
  {
    "source": "変更",
    "zh": "變更",
    "ja": "変更"
  },
  {
    "source": "編集",
    "zh": "編輯",
    "ja": "編集"
  },
  {
    "source": "完了",
    "zh": "完成",
    "ja": "完了"
  },
  {
    "source": "処理中",
    "zh": "處理中",
    "ja": "処理中"
  },
  {
    "source": "未処理",
    "zh": "尚未處理",
    "ja": "未処理"
  },
  {
    "source": "アップロード",
    "zh": "上傳",
    "ja": "アップロード"
  },
  {
    "source": "再試行",
    "zh": "重試",
    "ja": "再試行"
  },
  {
    "source": "タイトル",
    "zh": "標題",
    "ja": "タイトル"
  },
  {
    "source": "テンプレート",
    "zh": "範本",
    "ja": "テンプレート"
  },
  {
    "source": "箇条書き",
    "zh": "條列",
    "ja": "箇条書き"
  },
  {
    "source": "ニュース (news)",
    "zh": "新聞 (news)",
    "ja": "ニュース (news)"
  },
  {
    "source": "短い (10)",
    "zh": "短 (10)",
    "ja": "短い (10)"
  },
  {
    "source": "Default（システム標準）",
    "zh": "Default（系統預設）",
    "ja": "Default（システム標準）"
  },
  {
    "source": "Custom Profile Set ID（手動入力）",
    "zh": "Custom Profile Set ID（手動輸入）",
    "ja": "Custom Profile Set ID（手動入力）"
  },
  {
    "source": "会議 (meeting)",
    "zh": "會議 (meeting)",
    "ja": "会議 (meeting)"
  },
  {
    "source": "EC商品 (ecommerce)",
    "zh": "電商商品 (ecommerce)",
    "ja": "EC商品 (ecommerce)"
  },
  {
    "source": "普通 (20)",
    "zh": "標準 (20)",
    "ja": "普通 (20)"
  },
  {
    "source": "タグ生成",
    "zh": "生成 Tag",
    "ja": "タグ生成"
  },
  {
    "source": "タグ",
    "zh": "短片與標籤",
    "ja": "タグ"
  },
  {
    "source": "接続中...",
    "zh": "連線中…",
    "ja": "接続中..."
  },
  {
    "source": "✅ 接続成功",
    "zh": "✅ 連線成功",
    "ja": "✅ 接続成功"
  },
  {
    "source": "✅ Prod 接続成功",
    "zh": "✅ Prod 連線成功",
    "ja": "✅ Prod 接続成功"
  },
  {
    "source": "読み込み中...",
    "zh": "載入中…",
    "ja": "読み込み中..."
  },
  {
    "source": "全件取得中...",
    "zh": "正在取得全部資料…",
    "ja": "全件取得中..."
  },
  {
    "source": "状態確認中 ({0}/{1})...",
    "zh": "正在確認狀態（{0}/{1}）…",
    "ja": "状態確認中 ({0}/{1})..."
  },
  {
    "source": "動画がありません",
    "zh": "沒有影片",
    "ja": "動画がありません"
  },
  {
    "source": "{0}件選択",
    "zh": "已選取 {0} 筆",
    "ja": "{0}件選択"
  },
  {
    "source": "{0}問",
    "zh": "{0} 題",
    "ja": "{0}問"
  },
  {
    "source": "{0}/{1}ページ（全{2}件）",
    "zh": "第 {0}/{1} 頁（共 {2} 筆）",
    "ja": "{0}/{1}ページ（全{2}件）"
  },
  {
    "source": "待機中",
    "zh": "等待中",
    "ja": "待機中"
  }
];
  function escape(value){return value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
  function compile(template){const parts=template.split(/(\{\d+\})/g);return new RegExp('^'+parts.map(p=>/^\{\d+\}$/.test(p)?'([\\s\\S]*?)':escape(p)).join('')+'$');}
  function fill(template,args){return template.replace(/\{(\d+)\}/g,(_,i)=>args[Number(i)]??'');}
  const compiled=records.map(row=>({...row,sourcePattern:compile(row.source),zhPattern:compile(row.zh)}));
  function translate(value,language){const input=String(value??'');for(const row of compiled){let match=row.sourcePattern.exec(input);if(match)return fill(language==='ja'?row.ja:row.zh,match.slice(1));if(language==='ja'){match=row.zhPattern.exec(input);if(match)return fill(row.ja,match.slice(1));}}return input;}
  return Object.freeze({translate,records,fill});
});
