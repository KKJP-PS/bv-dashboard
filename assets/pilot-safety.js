/* Internal pilot accident-prevention controls. This is not server-side authorization. */
(function installPilot(global) {
  'use strict';
  const secretKeys = new Set(['token', 'prod_token']);
  const secrets = new Map();
  const signedUploads = new Set();
  const productionHosts = new Set(['api.one.blendvision.com']);
  const knownQaHosts = new Set(['api.one-qa.blendvision.io']);
  let qaOrigin = '';
  let qaConfirmed = false;
  const nativeFetch = global.fetch.bind(global);
  const translations = {
    zh: {
      title: '內部試行版安全範圍',
      summary: 'Production 寫入已鎖定；API token 僅保留在本頁記憶體，重新整理或離開後須重新輸入。Prod 連線請使用唯讀 token。',
      confirm: '我已確認主連線為 QA，並授權本頁對這個 QA 環境執行寫入。',
      clear: '清除本頁 token',
      locked: 'QA 寫入尚未授權；本機預覽暫不開放 Production 寫入。',
      enabled: 'QA 寫入已授權：',
      invalid: 'QA 寫入需要 HTTPS、已確認的 QA 網域或明確的 QA BlendVision 網域，以及主連線 token／Org ID。',
      denied: '內部試行版已阻擋此寫入：僅可寫入已確認的 QA 環境。Production 寫入不開放。',
      transport: '內部試行版不允許不安全或非核准 API 目的地。',
      credentials: 'Token 只保留於本頁記憶體，不會持久保存。',
      cleared: '已清除本頁 token 與 QA 寫入授權。'
    },
    ja: {
      title: '内部試行版の安全範囲',
      summary: 'Production への書き込みは禁止です。API token はこのページのメモリだけに保持し、再読み込み・離脱時に消去します。Prod 接続には読み取り専用 token を使用してください。',
      confirm: 'メイン接続先が QA であることを確認し、このページから当該 QA 環境への書き込みを許可します。',
      clear: 'このページの token を消去',
      locked: 'QA 書き込みは未承認です。このプレビューでは Production 書き込みを許可しません。',
      enabled: 'QA 書き込みを許可：',
      invalid: 'QA 書き込みには HTTPS、既存の QA ドメインまたは明確な QA BlendVision ドメイン、メイン接続 token と Org ID が必要です。',
      denied: '内部試行版が書き込みをブロックしました。確認済み QA 環境にのみ書き込めます。Production 書き込みは禁止です。',
      transport: '安全でない接続先、または未承認の API 接続先は許可されません。',
      credentials: 'Token はこのページのメモリにのみ保持し、永続保存しません。',
      cleared: 'このページの token と QA 書き込み承認を消去しました。'
    }
  };
  function storage(name) { try { return global[name]; } catch (_) { return null; } }
  function removeLegacySecrets() {
    for (const name of ['localStorage', 'sessionStorage']) {
      for (const key of secretKeys) { try { storage(name)?.removeItem('bv_' + key); } catch (_) {} }
    }
  }
  const volatileConfig = new Map();
  function config(key) {
    if (secretKeys.has(key)) return secrets.get(key) || '';
    if (volatileConfig.has(key)) return volatileConfig.get(key);
    try { return storage('localStorage')?.getItem('bv_' + key) || ''; } catch (_) { return ''; }
  }
  function language() {
    try { const saved = storage('localStorage')?.getItem('bv_ui_lang'); return saved === 'ja' ? 'ja' : saved === 'zh' ? 'zh' : global.document?.documentElement?.lang === 'ja' ? 'ja' : 'zh'; } catch (_) { return global.document?.documentElement?.lang === 'ja' ? 'ja' : 'zh'; }
  }
  function text(key) { return translations[language()][key]; }
  function invalidateQa() {
    qaOrigin = ''; qaConfirmed = false; signedUploads.clear();
    const checkbox = global.document?.getElementById('pilot-qa-confirm');
    if (checkbox) checkbox.checked = false;
    renderStatus();
  }
  function setConfig(key, value) {
    const normalized = String(value || '');
    const changed = config(key) !== normalized;
    if (secretKeys.has(key)) {
      secrets.set(key, normalized);
      removeLegacySecrets();
    } else {
      volatileConfig.set(key, normalized);
      try { storage('localStorage')?.setItem('bv_' + key, normalized); } catch (_) {}
    }
    if (changed && ['token', 'base_url', 'org_id', 'site_id'].includes(key)) invalidateQa();
  }
  function clearSecrets() {
    secrets.clear(); removeLegacySecrets(); invalidateQa();
    for (const id of ['s-token', 's-prod-token']) {
      const input = global.document?.getElementById(id); if (input) input.value = '';
    }
    renderStatus();
  }
  function isQaApi(url) {
    return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      !productionHosts.has(url.hostname) && (knownQaHosts.has(url.hostname) ||
      (url.hostname.endsWith('.blendvision.com') && /(^|[.-])qa([.-]|$)/i.test(url.hostname) &&
      !/(^|[.-])(prod|production)([.-]|$)/i.test(url.hostname)));
  }
  function isTrustedApi(url) {
    return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      (productionHosts.has(url.hostname) || isQaApi(url));
  }
  function configureQaWrites(enabled) {
    if (!enabled) { invalidateQa(); return false; }
    let url;
    try { url = new URL(config('base_url')); } catch (_) { invalidateQa(); throw new Error(text('invalid')); }
    if (!isQaApi(url) || !config('token') || !config('org_id')) {
      invalidateQa(); throw new Error(text('invalid'));
    }
    qaOrigin = url.origin; qaConfirmed = true; signedUploads.clear();
    renderStatus(); return true;
  }
  function status() { return Object.freeze({ productionWrites: false, qaConfirmed, qaOrigin }); }
  function renderStatus() {
    const document = global.document; if (!document) return;
    for (const [id, key] of [['pilot-safety-title', 'title'], ['pilot-safety-summary', 'summary'],
      ['pilot-qa-confirm-label', 'confirm'], ['pilot-clear-tokens', 'clear']]) {
      const element = document.getElementById(id); if (element) element.textContent = text(key);
    }
    const element = document.getElementById('pilot-safety-status');
    if (element) element.textContent = qaConfirmed ? text('enabled') + qaOrigin : text('locked');
    const checkbox = document.getElementById('pilot-qa-confirm'); if (checkbox) checkbox.checked = qaConfirmed;
  }
  function isSignedUrl(value) {
    try {
      const url = new URL(value);
      const keys = Array.from(url.searchParams.keys(), (key) => key.toLowerCase());
      return url.protocol === 'https:' && !url.username && !url.password &&
        keys.some((key) => ['x-amz-signature', 'x-goog-signature', 'sig'].includes(key));
    } catch (_) { return false; }
  }
  async function registerQaUploadUrls(request, response) {
    if (!qaConfirmed || new URL(request.url).origin !== qaOrigin || !response.ok ||
      response.redirected || (response.url && new URL(response.url).origin !== qaOrigin) ||
      !/\bjson\b/i.test(response.headers.get('content-type') || '')) return;
    try {
      const payload = await response.clone().json();
      function visit(value, depth) {
        if (depth > 12 || !value || typeof value !== 'object') return;
        for (const [key, child] of Object.entries(value)) {
          if (typeof child === 'string' && ['presigned_url', 'upload_url', 'url'].includes(key) && isSignedUrl(child)) {
            signedUploads.add(new URL(child).href);
          } else if (child && typeof child === 'object') visit(child, depth + 1);
        }
      }
      visit(payload, 0);
    } catch (_) { /* Only successfully decoded QA responses can authorize upload destinations. */ }
  }
  async function guardedFetch(input, init) {
    const request = new global.Request(input, init);
    const url = new URL(request.url);
    const authorization = request.headers.get('authorization');
    if (url.username || url.password || (authorization && !isTrustedApi(url))) throw new Error(text('transport'));
    const summaryRead = request.method === 'POST' && url.pathname === '/bv/cms/v2alpha1/summaries:fetch' && isTrustedApi(url);
    const safeMethod = ['GET', 'HEAD', 'OPTIONS'].includes(request.method) || summaryRead;
    if (!safeMethod) {
      if (productionHosts.has(url.hostname)) throw new Error(text('denied'));
      const qaApiWrite = qaConfirmed && isQaApi(url) && url.origin === qaOrigin &&
        authorization === 'Bearer ' + config('token') &&
        request.headers.get('x-bv-org-id') === config('org_id');
      const qaSignedUpload = qaConfirmed && request.method === 'PUT' && !authorization &&
        !isTrustedApi(url) && !url.hostname.endsWith('.kkstream.io') &&
        !url.hostname.endsWith('.blendvision.com') && signedUploads.has(url.href);
      if (!qaApiWrite && !qaSignedUpload) throw new Error(text('denied'));
    }
    // Do not allow redirects to turn an approved write into a production or different-origin write.
    const guarded = new global.Request(request, { redirect: !safeMethod || authorization ? 'error' : request.redirect });
    // Read-only summary :fetch is POST-shaped; all real writes invalidate UI scan results.
    if (!safeMethod && !summaryRead && typeof global.CustomEvent === 'function' && global.dispatchEvent) {
      global.dispatchEvent(new global.CustomEvent('bv:api-write'));
    }
    const response = await nativeFetch(guarded);
    await registerQaUploadUrls(guarded, response);
    return response;
  }
  function attachUi() {
    renderStatus();
    global.document?.getElementById('pilot-clear-tokens')?.addEventListener('click', () => {
      clearSecrets(); if (typeof global.toast === 'function') global.toast(text('cleared'), 'info');
    });
    for (const id of ['s-token', 's-base-url', 's-org-id', 's-site-id']) {
      global.document?.getElementById(id)?.addEventListener('input', invalidateQa);
    }
    global.document?.getElementById('pilot-qa-confirm')?.addEventListener('change', (event) => {
      if (!event.target.checked) invalidateQa();
    });
  }
  removeLegacySecrets();
  Object.defineProperty(global, 'fetch', { value: guardedFetch, writable: false, configurable: false });
  Object.defineProperty(global, 'BVPilot', { value: Object.freeze({ config, setConfig, clearSecrets, configureQaWrites,
    status, renderStatus, credentialNotice: () => text('credentials') }), writable: false, configurable: false });
  global.addEventListener('pagehide', clearSecrets);
  if (global.document?.readyState === 'loading') global.document.addEventListener('DOMContentLoaded', attachUi, { once: true });
  else attachUi();
})(window);
