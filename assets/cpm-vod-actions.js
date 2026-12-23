/* Missing name-management entrances, using only existing guarded CPM commands. */
(function (global) {
  'use strict';
  const words = {
    zh: {sync: '↔ VOD 名稱同步至 CPM', syncTip: '同步目前已載入清單中名稱不同的影片；不依勾選範圍。', edit: '編輯 CPM 名稱', title: '單筆修改 CPM 名稱', old: '目前 CPM 名稱', source: 'VOD 名稱', newName: '新的 CPM 名稱', save: '儲存名稱', cancel: '取消', warning: '變更這支授權影片的 CPM 名稱，不變更原始 VOD 名稱；沿用原有更新流程。儲存時仍需通過環境授權及 Production 雙重確認。', unavailable: '操作進行中或尚未完成連線設定。', failed: '更新未完成，請重新載入清單並查看結果。'},
    ja: {sync: '↔ VOD 名を CPM に同期', syncTip: '読込済み一覧の名前が異なる動画を同期します。チェックの範囲には限定されません。', edit: 'CPM 名を編集', title: 'CPM 名を個別変更', old: '現在の CPM 名', source: 'VOD 名', newName: '新しい CPM 名', save: '名前を保存', cancel: 'キャンセル', warning: 'このライセンス動画の CPM 名を指定し、元の VOD 名は変更しません。既存の更新フローを使います。保存には環境の承認・Production の二段階確認が必要です。', unavailable: '操作中、または接続設定が未完了です。', failed: '更新未完了です。一覧を再読込して結果を確認してください。'}
  };
  let state = null, modal = null, opener = null, syncButton;
  const language = () => document.documentElement.lang.startsWith('zh') ? 'zh' : 'ja';
  const W = key => words[language()][key];
  const rows = () => typeof cpmVodData === 'undefined' ? [] : cpmVodData;
  const busy = () => !!state?.busy || !!document.getElementById('local-operation-status')?.textContent;
  const ready = () => !!state?.configured && !!state?.siteId && !busy();
  const fullListScope = () => document.getElementById('media-cpm-context')?.hidden !== false;
  const node = (tag, text, className) => {const el = document.createElement(tag);if (text) el.textContent = text;if (className) el.className = className;return el;};
  function close() {if (!modal) return;modal.remove();modal = null;const previous = opener;opener = null;if (previous?.isConnected) previous.focus({preventScroll: true});}
  function openEdit(contentId, trigger) {
    if (!ready() || trigger.closest('tr')?.hidden) return;const record = rows().find(row => row.content_id === contentId);if (!record) return;
    close();opener = trigger;modal = node('div', '', 'cva-overlay');modal.id = 'cva-edit-dialog';modal.setAttribute('role', 'dialog');modal.setAttribute('aria-modal', 'true');modal.setAttribute('aria-labelledby', 'cva-edit-heading');
    const panel = node('form', '', 'cva-panel'), title = node('h2', W('title'));title.id = 'cva-edit-heading';panel.append(title);
    const meta = node('dl', '', 'cva-meta');for (const [name, value] of [[W('old'), record.title], [W('source'), record.vod_name], ['Content ID', record.content_id]]) meta.append(node('dt', name), node('dd', value || '—'));panel.append(meta);
    const label = node('label', W('newName')), input = node('input');label.htmlFor = 'cva-title-input';input.id = 'cva-title-input';input.type = 'text';input.value = record.title;input.required = true;input.autocomplete = 'off';
    const warning = node('p', W('warning'), 'cva-note');warning.id = 'cva-edit-note';input.setAttribute('aria-describedby', warning.id);const error = node('p', '', 'cva-error');error.setAttribute('role', 'status');
    const buttons = node('div', '', 'cva-buttons'), cancel = node('button', W('cancel'), 'btn btn-secondary'), save = node('button', W('save'), 'btn btn-primary');cancel.type = 'button';save.type = 'submit';save.id = 'cva-edit-save';buttons.append(cancel, save);panel.append(label, input, warning, error, buttons);modal.append(panel);document.body.append(modal);
    const update = () => {save.disabled = !input.value.trim() || input.value.trim() === record.title || !ready();};input.addEventListener('input', update);cancel.addEventListener('click', close);modal.addEventListener('click', event => {if (event.target === modal) close();});
    modal.addEventListener('keydown', event => {if (event.key === 'Escape') {event.preventDefault();close();}if (event.key !== 'Tab') return;const controls = [...panel.querySelectorAll('input,button')].filter(el => !el.disabled), first = controls[0], last = controls[controls.length - 1];if (event.shiftKey && document.activeElement === first) {event.preventDefault();last.focus();}else if (!event.shiftKey && document.activeElement === last) {event.preventDefault();first.focus();}});
    panel.addEventListener('submit', async event => {
      event.preventDefault();if (!ready() || !input.value.trim() || input.value.trim() === record.title) return;
      const newTitle = input.value.trim(), visibility = record.visibility;close();
      // Existing context lock, per-command confirmation and original update payload.
      try {await global.BVLocalOperations.run(() => global.cpmVodUpdateTitle(contentId, newTitle, visibility), {write: true, scope: {action: W('edit'), targets: '1 Content ID: ' + contentId}});}catch {global.toast(W('failed'), 'error');}
    });update();input.focus();input.select();
  }
  function refresh() {
    if (!syncButton) return;if(syncButton.textContent !== W('sync')) syncButton.textContent = W('sync');syncButton.title = W('syncTip');syncButton.setAttribute('aria-label', W('sync') + ' · ' + W('syncTip'));syncButton.disabled = !ready() || !fullListScope() || !rows().some(row => row.vod_name && row.vod_name.trim() !== row.title.trim());
    for (const tr of document.querySelectorAll('#cpm-vod-tbody tr')) {
      const contentId = tr.querySelector('.cpm-vod-cb')?.value, actions = tr.lastElementChild;if (!contentId || !actions) continue;
      let edit = actions.querySelector('[data-cva-edit]');if (!edit) {edit = node('button', '✎', 'btn btn-secondary btn-xs');edit.type = 'button';edit.dataset.cvaEdit = contentId;edit.addEventListener('click', () => openEdit(edit.dataset.cvaEdit, edit));actions.prepend(edit);}
      edit.title = W('edit');edit.setAttribute('aria-label', W('edit'));edit.disabled = !ready();
    }
  }
  function boot() {
    const exportButton = document.getElementById('cpm-vod-csv-btn');if (!exportButton) return;
    syncButton = node('button', W('sync'), 'btn btn-secondary btn-sm');syncButton.id = 'cva-sync-names';syncButton.type = 'button';exportButton.before(syncButton);
    syncButton.addEventListener('click', async () => {
      if (!ready() || !fullListScope()) return;const targets = rows().filter(row => row.vod_name && row.vod_name.trim() !== row.title.trim());if (!targets.length) return;
      try {await global.BVLocalOperations.run(() => global.batchUpdateCpmTitlesFromTable(), {write: true, scope: {action: W('sync'), targets: targets.length + ' Content ID(s): ' + targets.map(row => row.content_id).join(', ')}});}catch {global.toast(W('failed'), 'error');}
    });
    global.addEventListener('bv:state', event => {state = event.detail;refresh();});global.addEventListener('bv:context', close);global.addEventListener('bv:page', close);
    new MutationObserver(refresh).observe(document.getElementById('cpm-vod-tbody'), {childList: true});
    const sourceScope = document.getElementById('media-cpm-context');if(sourceScope) new MutationObserver(refresh).observe(sourceScope,{attributes:true,attributeFilter:['hidden']});
    new MutationObserver(() => {close();refresh();}).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once: true});else boot();
})(window);
