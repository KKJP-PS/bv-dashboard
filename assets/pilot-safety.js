/* Internal pilot accident-prevention controls. This is not server-side authorization. */
(function installPilot(global) {
  'use strict';
  const secretKeys = new Set(['token', 'prod_token']);
  const secrets = new Map();
  const signedUploads = new Map();
  const productionHosts = new Set(['api.one.blendvision.com']);
  const knownQaHosts = new Set(['api.one-qa.blendvision.io']);
  let qaOrigin = '';
  let qaConfirmed = false;
  const nativeFetch = global.fetch.bind(global);
  const translations = {
    zh: {
      title: '正式環境寫入與 token 保護',
      summary: 'QA 可授權本頁寫入；Production 每次指令需雙重確認。API token 僅保留在本頁記憶體，重新整理或離開後須重新輸入；後端仍檢查 token 權限。',
      confirm: '我已確認主連線為 QA，並授權本頁對這個 QA 環境執行寫入。',
      clear: '清除本頁 token',
      locked: 'QA 寫入尚未授權；Production 指令會另外要求雙重確認。',
      enabled: 'QA 寫入已授權：',
      invalid: 'QA 寫入需要 HTTPS、已確認的 QA 網域或明確的 QA BlendVision 網域，以及主連線 token／Org ID。',
      denied: '已阻擋此寫入：請確認主連線、Org／Site、token 權限與當次寫入授權。',
      transport: '內部試行版不允許不安全或非核准 API 目的地。',
      credentials: 'Token 只保留於本頁記憶體，不會持久保存。',
      cleared: '已清除本頁 token 與 QA 寫入授權。'
    },
    ja: {
      title: '本番書き込み・token の保護',
      summary: 'QA はこのページの書き込みを承認できます。Production は操作ごとに二段階確認します。API token はページのメモリだけに保持し、再読み込み・離脱で消去します。API 側の token 権限チェックは引き続き必要です。',
      confirm: 'メイン接続先が QA であることを確認し、このページから当該 QA 環境への書き込みを許可します。',
      clear: 'このページの token を消去',
      locked: 'QA 書き込みは未承認です。Production は操作ごとに二段階確認します。',
      enabled: 'QA 書き込みを許可：',
      invalid: 'QA 書き込みには HTTPS、既存の QA ドメインまたは明確な QA BlendVision ドメイン、メイン接続 token と Org ID が必要です。',
      denied: '書き込みをブロックしました。主接続・Org／Site・token 権限・今回の承認を確認してください。',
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
  // Production permission is command-scoped, never a saved session preference.
  let productionGrant = null, confirmationPending = false, contextEpoch = 0;
  const productionLabels = {
    zh: {title:'Production 寫入確認',review:'步驟 1／2：核對正式環境與本次指令',verify:'步驟 2／2：輸入完整 Org ID 再送出',warning:'這會修改正式環境資料。請確認範圍並先備份需要保留的內容；送出後無法由本工具自動復原。',scope:'本次操作',target:'操作範圍',unknown:'依本次指令的選取、匯入預覽或表單執行。未列出個別 ID 時，請先取消並檢查原頁範圍。',next:'已核對，下一步',submit:'確認 Production 寫入',cancel:'取消',input:'請輸入上方完整 Org ID（不是 token）',backup:'我已核對操作範圍、備份需求與不可自動復原的風險',limit:'授權只限本次指令，最多 10 分鐘；完成、取消、連線變更或過期即失效，不延用到下一次。',denied:'Production 寫入需有效且已儲存的主連線，以及本次指令的雙重確認。',cancelled:'已取消 Production 寫入，未送出本次指令。',busy:'另一個 Production 指令正在確認或執行，請等待。',expired:'Production 授權已失效。請重新核對並執行本次指令。'},
    ja: {title:'Production 書き込み確認',review:'手順 1／2：本番環境と今回の操作を確認',verify:'手順 2／2：Org ID 全体を入力して送信',warning:'本番データを変更します。対象と必要なバックアップを確認してください。送信後、このツールでは自動的に元に戻せません。',scope:'今回の操作',target:'操作対象',unknown:'今回の選択・インポートプレビュー・フォームに基づきます。個別 ID がない場合は一度キャンセルし、元画面の対象を確認してください。',next:'確認して次へ',submit:'Production への書き込みを確定',cancel:'キャンセル',input:'上記の Org ID 全体を入力（token ではありません）',backup:'操作対象・バックアップの要否・自動復元できないリスクを確認しました',limit:'今回の操作だけ、最長10分間有効です。終了・取消・接続変更・期限切れで失効し、次回には引き継ぎません。',denied:'Production 書き込みには保存済みの有効な主接続と、今回の二段階確認が必要です。',cancelled:'Production 書き込みをキャンセルしました。今回の指令は送信していません。',busy:'別の Production 操作を確認・実行中です。お待ちください。',expired:'Production の承認が失効しました。対象を再確認して実行してください。'}
  };
  const prodText = key => productionLabels[language()][key];
  function cancelled(message = prodText('cancelled')) { const error = new Error(message); error.name = 'ProductionWriteCancelled'; return error; }
  function captureProduction() {
    let url; try { url = new URL(config('base_url')); } catch (_) { return null; }
    if (!isTrustedApi(url) || !productionHosts.has(url.hostname) || !config('token') || !config('org_id')) return null;
    for (const [id,key] of [['s-base-url','base_url'],['s-org-id','org_id'],['s-site-id','site_id'],['s-token','token']]) {
      const el=global.document?.getElementById(id); if (el && String(el.value || '').trim() !== config(key).trim()) return null;
    }
    return {origin:url.origin, orgId:config('org_id'), siteId:config('site_id'), token:config('token'), epoch:contextEpoch};
  }
  function sameProduction(left, right) { return !!left && !!right && ['origin','orgId','siteId','token','epoch'].every(key=>left[key]===right[key]); }
  function validProductionGrant() { return !!productionGrant && Date.now() < productionGrant.expires && sameProduction(productionGrant.context,captureProduction()); }
  function redactProduction(value) {
    let out=String(value || '');for(const token of secrets.values()) if(token)out=out.split(token).join('[token]');
    return out.replace(/(?:glpat-[\w.-]+|eyJ[\w-]+\.[\w-]+\.[\w-]+)/g,'[token]').slice(0,5000);
  }
  async function confirmProduction(scope, captured) {
    const document=global.document;
    if (!document?.createElement || !document.body) throw cancelled(prodText('denied'));
    return new Promise(resolve=>{
      const opener=document.activeElement,dialog=document.createElement('div');dialog.id='production-write-dialog';dialog.className='production-write-dialog';
      dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','production-write-title');
      const panel=document.createElement('section');panel.className='production-write-panel';panel.tabIndex=-1;
      const title=document.createElement('h2');title.id='production-write-title';title.textContent=prodText('title');
      const step=document.createElement('h3');step.textContent=prodText('review');
      const warning=document.createElement('p');warning.className='production-write-warning';warning.textContent=prodText('warning');
      const target=document.createElement('pre');target.id='production-write-target';
      target.textContent='Production\n'+captured.origin+'\nOrg ID: '+captured.orgId+'\nCPM Site ID: '+(captured.siteId||'—')+'\n'+prodText('scope')+': '+redactProduction(scope?.action||'API write')+'\n'+prodText('target')+': '+redactProduction(scope?.targets||prodText('unknown'));
      const note=document.createElement('p');note.textContent=prodText('limit');
      const form=document.createElement('div');form.hidden=true;form.id='production-write-verification';
      const label=document.createElement('label');label.textContent=prodText('input');label.htmlFor='production-write-org';
      const input=document.createElement('input');input.id='production-write-org';input.type='text';input.autocomplete='off';input.spellcheck=false;
      const riskLabel=document.createElement('label');riskLabel.className='production-write-risk';const risk=document.createElement('input');risk.id='production-write-risk';risk.type='checkbox';const riskText=document.createElement('span');riskText.textContent=prodText('backup');riskLabel.append(risk,riskText);form.append(label,input,riskLabel);
      const actions=document.createElement('div');actions.className='btn-row';const cancel=document.createElement('button');cancel.id='production-write-cancel';cancel.type='button';cancel.className='btn btn-secondary';cancel.textContent=prodText('cancel');
      const next=document.createElement('button');next.id='production-write-next';next.type='button';next.className='btn btn-primary';next.textContent=prodText('next');
      const submit=document.createElement('button');submit.id='production-write-submit';submit.type='button';submit.className='btn btn-danger';submit.textContent=prodText('submit');submit.hidden=true;submit.disabled=true;
      actions.append(cancel,next,submit);panel.append(title,step,warning,target,note,form,actions);dialog.append(panel);document.body.append(dialog);
      let closed=false;
      function close(approved=false){if(closed)return;closed=true;global.removeEventListener('bv:context',changed);global.removeEventListener('bv:page',changed);global.removeEventListener('pagehide',changed);document.removeEventListener('input',edited,true);dialog.remove();if(opener?.isConnected)opener.focus({preventScroll:true});resolve(approved&&sameProduction(captured,captureProduction()));}
      function changed(){close(false);}function edited(event){if(['s-token','s-base-url','s-org-id','s-site-id','s-lang'].includes(event.target?.id))close(false);}
      function update(){submit.disabled=input.value!==captured.orgId||!risk.checked||!sameProduction(captured,captureProduction());}
      next.addEventListener('click',()=>{if(!sameProduction(captured,captureProduction()))return close(false);step.textContent=prodText('verify');form.hidden=false;next.hidden=true;submit.hidden=false;input.focus();});
      input.addEventListener('input',update);risk.addEventListener('change',update);submit.addEventListener('click',()=>{update();if(!submit.disabled)close(true);});cancel.addEventListener('click',()=>close(false));
      dialog.addEventListener('click',event=>{if(event.target===dialog)close(false);});
      dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close(false);}if(event.key==='Tab'){const controls=[...panel.querySelectorAll('input,button')].filter(el=>!el.disabled&&!el.hidden&&!el.closest('[hidden]'));const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&(document.activeElement===first||document.activeElement===panel)){event.preventDefault();last?.focus();}else if(!event.shiftKey&&(document.activeElement===last||document.activeElement===panel)){event.preventDefault();first?.focus();}}});
      global.addEventListener('bv:context',changed);global.addEventListener('bv:page',changed);global.addEventListener('pagehide',changed);document.addEventListener('input',edited,true);cancel.focus({preventScroll:true});
    });
  }
  async function withProductionWrite(scope, callback) {
    const context=captureProduction();if(!context)throw new Error(prodText('denied'));
    if(productionGrant || confirmationPending)throw new Error(prodText('busy'));
    confirmationPending=true;
    try {
      if(!await confirmProduction(scope,context))throw cancelled();
      if(!sameProduction(context,captureProduction()))throw cancelled(prodText('expired'));
      productionGrant={context,expires:Date.now()+10*60*1000};
      return await callback();
    } finally {productionGrant=null;confirmationPending=false;}
  }

  function invalidateQa() {
    qaOrigin = ''; qaConfirmed = false; signedUploads.clear(); contextEpoch++; productionGrant=null;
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
  function status() { return Object.freeze({ productionWrites: !!captureProduction(), productionCommandAuthorized:validProductionGrant(), qaConfirmed, qaOrigin }); }
  function renderStatus() {
    const document = global.document; if (!document) return;
    for (const [id, key] of [['pilot-safety-title', 'title'], ['pilot-safety-summary', 'summary'],
      ['pilot-qa-confirm-label', 'confirm'], ['pilot-clear-tokens', 'clear']]) {
      const element = document.getElementById(id); if (element) element.textContent = text(key);
    }
    const element = document.getElementById('pilot-safety-status');
    if (element) element.textContent = captureProduction() ? (language()==='ja'?'Production：操作ごとに二段階確認':'Production：每次指令雙重確認') : qaConfirmed ? text('enabled') + qaOrigin : text('locked');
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
    const origin=new URL(request.url).origin;
    if(request.headers.get('authorization')!=='Bearer '+config('token')||request.headers.get('x-bv-org-id')!==config('org_id'))return;
    if (!(qaConfirmed&&origin===qaOrigin || validProductionGrant()&&origin===productionGrant.context.origin) || !response.ok ||
      response.redirected || (response.url && new URL(response.url).origin !== origin) ||
      !/\bjson\b/i.test(response.headers.get('content-type') || '')) return;
    try {
      const payload = await response.clone().json();
      function visit(value, depth) {
        if (depth > 12 || !value || typeof value !== 'object') return;
        for (const [key, child] of Object.entries(value)) {
          if (typeof child === 'string' && ['presigned_url', 'upload_url', 'url'].includes(key) && isSignedUrl(child)) {
            signedUploads.set(new URL(child).href,{origin,epoch:contextEpoch});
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
    const fileDownload = request.method === 'POST' && /^\/bv\/cms\/v1\/library\/files\/[^/]+:download$/.test(url.pathname) && isTrustedApi(url);
    const safeMethod = ['GET', 'HEAD', 'OPTIONS'].includes(request.method) || summaryRead || fileDownload;
    const productionContext=captureProduction();
    const siteMatch=!/^\/bv\/cpm\/[^/]+\/sites\//.test(url.pathname)||decodeURIComponent(url.pathname.split('/')[5]||'')===config('site_id');
    const mainProductionWrite=!safeMethod&&productionContext&&url.origin===productionContext.origin&&authorization==='Bearer '+productionContext.token&&request.headers.get('x-bv-org-id')===productionContext.orgId&&siteMatch;
    const upload=signedUploads.get(url.href);
    const signedProductionWrite=!safeMethod&&productionContext&&upload?.origin===productionContext.origin&&upload.epoch===contextEpoch&&request.method==='PUT'&&!authorization&&!isTrustedApi(url)&&!url.hostname.endsWith('.kkstream.io')&&!url.hostname.endsWith('.blendvision.com');
    if (!safeMethod) {
      if (mainProductionWrite || signedProductionWrite) {
        if (!productionGrant) return withProductionWrite({action:request.method+' '+url.pathname,targets:request.method+' '+url.pathname},()=>guardedFetch(request));
        if(!validProductionGrant())throw new Error(prodText('expired'));
      } else {
        const qaApiWrite = qaConfirmed && isQaApi(url) && url.origin === qaOrigin && authorization === 'Bearer ' + config('token') && request.headers.get('x-bv-org-id') === config('org_id') && siteMatch;
        const qaSignedUpload = qaConfirmed && request.method === 'PUT' && !authorization && !isTrustedApi(url) && !url.hostname.endsWith('.kkstream.io') && !url.hostname.endsWith('.blendvision.com') && upload?.origin===qaOrigin && upload.epoch===contextEpoch;
        if (!qaApiWrite && !qaSignedUpload) throw new Error(text('denied'));
      }
    }
    // Do not allow redirects to turn an approved write into a production or different-origin write.
    const guarded = new global.Request(request, { redirect: !safeMethod || authorization ? 'error' : request.redirect });
    // Read-only summary :fetch is POST-shaped; all real writes invalidate UI scan results.
    if (!safeMethod && !summaryRead && typeof global.CustomEvent === 'function' && global.dispatchEvent) {
      global.dispatchEvent(new global.CustomEvent('bv:api-write'));
    }
    const epoch=contextEpoch;
    const response = await nativeFetch(guarded);
    if(epoch===contextEpoch)await registerQaUploadUrls(guarded, response);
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
    status, renderStatus, withProductionWrite, credentialNotice: () => text('credentials') }), writable: false, configurable: false });
  global.addEventListener('pagehide', clearSecrets);
  if (global.document?.readyState === 'loading') global.document.addEventListener('DOMContentLoaded', attachUi, { once: true });
  else attachUi();
})(window);
