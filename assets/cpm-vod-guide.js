/* Illustrated licensed-video SOP. Static guidance only: no API, CSV or write handlers. */
(function (global) {
  'use strict';
  const copy = {
    zh: {
      title: '操作指南與 CSV 說明', intro: '「授權影片」用於管理已加入 CPM（Content Provider Management）的影片。',
      context: '從 VOD 加入 CPM 後，影片名稱有時可能變成 UUID 或顯示不完整，因此可透過本頁同步 VOD 名稱、修改 CPM 影片名稱，以及批次管理公開狀態。',
      flow: [['🎬', '載入清單', '核對 VOD 與 CPM'], ['✏️', '更新名稱', '同步／單筆／CSV'], ['◉', '管理公開狀態', '確認選取與環境'], ['✓', '重新載入確認', '查看結果與失敗項目']],
      sections: ['3.1 名稱同步', '3.2 批次公開／非公開', '操作完成後的確認'],
      namesIntro: '畫面上會顯示兩種名稱：', names: [['VOD 名稱', '原始影片在 BlendVision One 中的名稱。'], ['CPM 名稱', '影片加入 CPM 後使用的名稱。']],
      examples: ['名稱對照示意 · 非真實影片資料', '資訊安全入門', 'UUID／不完整名稱', '同步或修改後', '與預期名稱一致'],
      methodsIntro: '可依需求使用以下三種方法：', methodTitles: ['方法 A：一鍵同步', '方法 B：單筆修改', '方法 C：CSV 批次改名'], recommended: '建議優先嘗試',
      methodIcons: ['↔', '✎', '▤'], methodNotes: ['適合讓 CPM 名稱與 VOD 名稱一致。', '適合個別修改或保留不同的 CPM 名稱。', '直接同步未生效時，也可用 CSV 批次更新。'],
      stepsA: ['載入「授權影片清單」。', '確認 VOD 名稱與 CPM 名稱。', '使用「VOD Name → CPM Title」同步功能（按鈕：VOD 名稱同步至 CPM）。', '重新載入清單，確認 CPM 名稱是否已更新。'],
      fallback: '過往偶爾同步沒有反應或部分資料未更新。請看結果卡的 API 成功／失敗與重新查詢數量；未確認時不能當成成功，必要時改用方法 C。',
      stepsB: ['找到需要修改名稱的影片。', '使用該筆資料的編輯功能。', '修改 CPM 名稱並儲存。', '重新確認名稱。'],
      stepsC: ['點擊「⬇ CSV」，下載目前授權影片清單。', '使用 Excel 或 Google Sheets 開啟 CSV。', '將 VOD 名稱欄（<code>vod_name</code>）的內容複製到 <code>cpm_title</code> 欄。', '需要保留不同名稱的影片，可個別修改 <code>cpm_title</code>。', '保留其他 ID 與必要欄位，不調換對應關係。', '儲存為 CSV 格式。', '點擊「⬆ CSV で title 上書き」，上傳修改後的檔案（中文介面：<b>以 CSV 更新授權影片標題</b>）。', '確認執行結果，重新載入清單檢查名稱。'],
      csvHeading: 'CSV 注意事項', csvNotes: ['只修改需要更新的 <code>cpm_title</code>，其他 ID 與必要欄位請保留原值。', '請勿調換影片資料的對應關係。', '建議保留原始 CSV 作為備份。', '現有 title 匯入解析有引號、逗號與內嵌換行限制；新增的前端檢查會阻止無法安全解析的 CSV。'],
      csvCaption: 'CSV 編輯示意 · 本例只變更 cpm_title', csvBefore: '修改前', csvAfter: '修改後', unchanged: 'ID 與 vod_name 不變',
      visibilityIntro: '可一次管理多支授權影片的公開狀態。', visibilitySteps: ['載入授權影片清單。', '勾選需要操作的影片，或使用全選。', '選擇「公開」或「非公開」。', '執行後重新載入，確認各影片狀態。'],
      visibilityFlow: [['☑', '勾選影片'], ['◉ / ○', '公開／非公開'], ['✓', '執行並確認']],
      visibilityWarning: 'CONTENT_VISIBILITY_PUBLISHED＝公開；CONTENT_VISIBILITY_DRAFT＝非公開。以實際 API 成功回應及重新查詢狀態為準，不是 Request 送出就完成。批次執行前請確認選取範圍及環境。',
      checks: [['名稱更新', '確認 CPM 名稱與預期一致。'], ['公開狀態', '確認影片狀態已切換。'], ['批次處理', '確認是否有失敗項目，必要時重新執行。']],
      reload: '若操作未生效，請先重新載入資料，避免重複送出相同請求。',
      safety: '所有寫入仍需通過原有授權與確認；Production 每次操作的雙重確認保持不變。',
      jump: '指南章節', csvDiagram: '將 vod_name 複製到 cpm_title，保留對應 ID。'
    },
    ja: {
      title: '操作ガイド・CSV の説明', intro: '「ライセンス動画」は、CPM（Content Provider Management）に追加済みの動画を管理する画面です。',
      context: 'VOD を CPM に追加した後、動画名が UUID になったり、一部しか表示されないことがあります。この画面で VOD 名の同期、CPM 動画名の変更、公開状態の一括管理ができます。',
      flow: [['🎬', '一覧を読み込む', 'VOD と CPM を確認'], ['✏️', '名前を更新', '同期／個別／CSV'], ['◉', '公開状態を管理', '対象と環境を確認'], ['✓', '再読込で確認', '結果・失敗項目を確認']],
      sections: ['3.1 名前の同期', '3.2 一括公開／非公開', '操作後の確認'],
      namesIntro: '画面には2種類の名前が表示されます。', names: [['VOD 名', 'BlendVision One にある元動画の名前。'], ['CPM 名', 'CPM に追加後に使用する動画名。']],
      examples: ['名前の比較例 · 実際の動画データではありません', '情報セキュリティ入門', 'UUID／不完全な名前', '同期・変更後', '意図した名前と一致'],
      methodsIntro: '目的に合わせて、次の3つの方法を選びます。', methodTitles: ['方法 A：直接同期', '方法 B：個別変更', '方法 C：CSV で一括変更'], recommended: '最初に試す方法',
      methodIcons: ['↔', '✎', '▤'], methodNotes: ['CPM 名を VOD 名に揃える場合。', '個別変更や別の CPM 名を残す場合。', '直接同期が反映されない場合にも使えます。'],
      stepsA: ['「ライセンス動画一覧」を読み込みます。', 'VOD 名と CPM 名を確認します。', '「VOD 名を CPM に同期」を実行します。', '一覧を再読込して、CPM 名の更新を確認します。'],
      fallback: '同期が反応しない、一部だけ更新されない場合は、方法 C を試してください。',
      stepsB: ['名前を変更する動画を探します。', 'その行の編集機能を開きます。', 'CPM 名を変更して保存します。', '変更後の名前を確認します。'],
      stepsC: ['「⬇ CSV」で現在のライセンス動画一覧をダウンロードします。', 'Excel または Google Sheets で CSV を開きます。', 'VOD 名の列（<code>vod_name</code>）を <code>cpm_title</code> 列にコピーします。', '別の名前を残す動画は、<code>cpm_title</code> を個別に編集します。', 'ID と必須列の値・対応関係を維持します。', 'CSV 形式で保存します。', '「⬆ CSV で title 上書き」で編集済みファイルをアップロードします。', '実行結果を確認し、一覧を再読込して名前を確認します。'],
      csvHeading: 'CSV の注意事項', csvNotes: ['更新が必要な <code>cpm_title</code> のみ編集し、ID や必須列は元の値を残します。', '動画データの対応関係を入れ替えないでください。', '元の CSV をバックアップとして保存してください。'],
      csvCaption: 'CSV 編集例 · この例は cpm_title だけを変更', csvBefore: '変更前', csvAfter: '変更後', unchanged: 'ID と vod_name は変更しない',
      visibilityIntro: '複数のライセンス動画の公開状態を一度に管理できます。', visibilitySteps: ['ライセンス動画一覧を読み込みます。', '対象をチェックするか、全選択します。', '「公開」または「非公開」を選びます。', '実行後に再読込して、各動画の状態を確認します。'],
      visibilityFlow: [['☑', '動画を選択'], ['◉ / ○', '公開／非公開'], ['✓', '実行して確認']],
      visibilityWarning: 'CONTENT_VISIBILITY_PUBLISHED＝公開、CONTENT_VISIBILITY_DRAFT＝非公開。送信だけで完了とせず、API の成功と再取得した状態を確認します。選択範囲と環境を再確認してください。',
      checks: [['名前の更新', 'CPM 名が意図した名前と一致すること。'], ['公開状態', '各動画の状態が切り替わったこと。'], ['一括処理', '失敗項目の有無を確認し、必要に応じて再実行すること。']],
      reload: '操作が反映されない場合は、同じリクエストを重複送信せず、先にデータを再読込してください。',
      safety: '書き込みには既存の承認・確認が必要です。Production の操作ごとの二段階確認は変わりません。',
      jump: 'ガイドの章', csvDiagram: 'vod_name を cpm_title にコピーし、対応する ID は維持します。'
    }
  };
  const sectionIds = ['cvg-names', 'cvg-visibility', 'cvg-confirm'];
  const node = (tag, className, text) => {const el = document.createElement(tag);if (className) el.className = className;if (text) el.textContent = text;return el;};
  // Markup below is developer-authored localized prose, never account or CSV data.
  function prose(tag, className, markup) {const el = node(tag, className);el.innerHTML = markup;return el;}
  function steps(items) {const list = node('ol', 'cvg-steps');for (const item of items) list.append(prose('li', '', item));return list;}
  function note(text, warning = false) {const box = node('aside', warning ? 'cvg-note cvg-warning' : 'cvg-note');box.append(node('span', 'cvg-note-icon', warning ? '⚠' : 'ⓘ'), node('p', '', text));return box;}
  function flow(items, compact = false) {const list = node('ol', compact ? 'cvg-flow cvg-flow-compact' : 'cvg-flow');for (const [icon, title, detail] of items) {const li = node('li');const symbol = node('span', 'cvg-flow-icon', icon);symbol.setAttribute('aria-hidden', 'true');li.append(symbol, node('strong', '', title));if (detail) li.append(node('span', 'cvg-flow-detail', detail));list.append(li);}return list;}
  function copyDiagram(label) {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 420 72');svg.setAttribute('role', 'img');svg.setAttribute('aria-label', label);svg.classList.add('cvg-copy-diagram');
    svg.innerHTML = '<rect x="1" y="10" width="144" height="48" rx="9" fill="#eaf3ff" stroke="#b4cee8"/><text x="73" y="40" text-anchor="middle" fill="#244e7b" font-size="16" font-family="monospace">vod_name</text><path d="M160 34 H246 M235 25 L246 34 L235 43" fill="none" stroke="#487fae" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="264" y="10" width="155" height="48" rx="9" fill="#eaf8ef" stroke="#9dceb1"/><text x="341" y="40" text-anchor="middle" fill="#226344" font-size="16" font-family="monospace">cpm_title</text>';
    return svg;
  }
  function csvExample(c) {
    const figure = node('figure', 'cvg-csv-example');figure.append(node('figcaption', '', c.csvCaption), copyDiagram(c.csvDiagram));
    const scroll = node('div', 'cvg-table-scroll'), table = node('table');const caption = node('caption', 'cvg-sr-only', c.csvCaption);table.append(caption);
    const head = node('thead'), headers = node('tr');for (const title of ['', 'content_id', 'vod_id', 'cpm_title', 'vod_name']) {const th = node('th', '', title);th.scope = 'col';headers.append(th);}head.append(headers);table.append(head);
    const body = node('tbody');for (const [phase, title] of [[c.csvBefore, '550e8400-…'], [c.csvAfter, c.examples[1]]]) {const row = node('tr');const th = node('th', '', phase);th.scope = 'row';row.append(th);for (const [i, value] of ['sample-content-01', 'sample-vod-01', title, c.examples[1]].entries()) row.append(node('td', i === 2 ? 'cvg-title-cell' : '', value));body.append(row);}table.append(body);scroll.append(table);figure.append(scroll, node('p', 'cvg-csv-caption', c.unchanged));return figure;
  }
  function build(c, language) {
    const root = node('article', 'cvg-guide');root.lang = language === 'zh' ? 'zh-Hant' : 'ja';root.dataset.locale = language;root.setAttribute('aria-label', c.title);
    const intro = node('header', 'cvg-intro');intro.append(node('p', 'cvg-lead', c.intro), node('p', '', c.context), flow(c.flow));root.append(intro);
    const nav = node('nav', 'cvg-jump');nav.setAttribute('aria-label', c.jump);c.sections.forEach((title, i) => {const a = node('a', '', title);a.href = '#' + sectionIds[i];a.addEventListener('click', event => {event.preventDefault();const target = root.querySelector('#' + sectionIds[i]);target.scrollIntoView({block: 'start'});target.focus({preventScroll: true});});nav.append(a);});root.append(nav);
    const names = node('section', 'cvg-section');names.id = sectionIds[0];names.tabIndex = -1;names.append(node('h3', '', c.sections[0]), node('p', '', c.namesIntro));
    const comparison = node('div', 'cvg-names');c.names.forEach(([title, detail], i) => {const card = node('div', 'cvg-name-card');card.append(node('strong', '', title), node('p', '', detail), node('span', i ? 'cvg-name-value cvg-name-uuid' : 'cvg-name-value', i ? '550e8400-…' : c.examples[1]));comparison.append(card);});
    const example = node('figure', 'cvg-name-example');example.append(node('figcaption', '', c.examples[0]), comparison, node('p', 'cvg-name-result', '↔ ' + c.examples[3] + ' · ' + c.examples[4]));names.append(example, node('p', '', c.methodsIntro));
    const methods = node('div', 'cvg-methods');for (let i = 0; i < 3; i++) {const method = node('section', 'cvg-method' + (i === 2 ? ' cvg-method-csv' : ''));method.dataset.method = 'ABC'[i];const heading = node('div', 'cvg-method-heading');const icon = node('span', 'cvg-method-icon', c.methodIcons[i]);icon.setAttribute('aria-hidden', 'true');heading.append(icon, node('h4', '', c.methodTitles[i]));if (i === 0) heading.append(node('span', 'cvg-badge', c.recommended));method.append(heading, node('p', 'cvg-method-note', c.methodNotes[i]), steps(c[['stepsA', 'stepsB', 'stepsC'][i]]));if (i === 0) method.append(note(c.fallback));if (i === 2) method.append(csvExample(c));methods.append(method);}names.append(methods);
    const csvNote = node('aside', 'cvg-csv-warning');csvNote.append(node('h4', '', '⚠ ' + c.csvHeading));const bullets = node('ul');for (const item of c.csvNotes) bullets.append(prose('li', '', item));csvNote.append(bullets);names.append(csvNote);root.append(names);
    const visibility = node('section', 'cvg-section');visibility.id = sectionIds[1];visibility.tabIndex = -1;visibility.append(node('h3', '', c.sections[1]), node('p', '', c.visibilityIntro), flow(c.visibilityFlow, true), steps(c.visibilitySteps), note(c.visibilityWarning, true));root.append(visibility);
    const confirm = node('section', 'cvg-section');confirm.id = sectionIds[2];confirm.tabIndex = -1;confirm.append(node('h3', '', c.sections[2]));const checks = node('ul', 'cvg-checks');for (const [title, detail] of c.checks) {const li = node('li'), icon = node('span', 'cvg-check-icon', '✓'), words = node('div');icon.setAttribute('aria-hidden', 'true');words.append(node('strong', '', title), node('p', '', detail));li.append(icon, words);checks.append(li);}confirm.append(checks, note(c.reload));root.append(confirm, node('p', 'cvg-safety', c.safety));return root;
  }
  function render() {
    const body = document.getElementById('local-cpm-guide-body');if (!body || global.BVCpmUI?.activeTab() !== 'cpmvod') return;
    const language = document.documentElement.lang.startsWith('zh') ? 'zh' : 'ja';
    if (body.firstElementChild?.classList.contains('cvg-guide') && body.firstElementChild.dataset.locale === language) return;
    body.replaceChildren(build(copy[language], language));
  }
  function boot() {
    const body = document.getElementById('local-cpm-guide-body');if (!body) return;
    // Native tab/locale changes rebuild this body. Replace only the licensed-video SOP.
    new MutationObserver(render).observe(body, {childList: true});
    new MutationObserver(render).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once: true});else boot();
})(window);
