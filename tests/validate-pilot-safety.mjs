import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = readFileSync(resolve(root, 'assets/pilot-safety.js'), 'utf8');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
let checks = 0;
function verify(condition, message) { assert.ok(condition, message); checks++; }
function store(initial = {}) {
  const data = new Map(Object.entries(initial)); const writes = [];
  return { data, writes, getItem: (key) => data.get(key) ?? null,
    setItem(key, value) { data.set(key, String(value)); writes.push([key, String(value)]); },
    removeItem(key) { data.delete(key); } };
}
function harness({ initial = {}, response } = {}) {
  const elements = new Map(); const events = new Map(); const requests = [];
  const localStorage = store(initial); const sessionStorage = store({ bv_token: 'old-session-placeholder' });
  function element(id) {
    if (!elements.has(id)) elements.set(id, { value: '', checked: false, textContent: '', events: new Map(),
      addEventListener(name, listener) { this.events.set(name, listener); } });
    return elements.get(id);
  }
  const window = { Request, localStorage, sessionStorage,
    document: { readyState: 'complete', getElementById: element },
    addEventListener: (name, listener) => events.set(name, listener),
    fetch: async (request) => {
      requests.push(request);
      return response ? response(request) : new Response('{}', { headers: { 'content-type': 'application/json' } });
    } };
  vm.runInNewContext(source, { window, URL }, { filename: 'pilot-safety.js' });
  return { window, api: window.BVPilot, localStorage, sessionStorage, elements, element, events, requests };
}
const prod = 'https://api.one.blendvision.com/bv/cms/v1/vods';
const qa = 'https://qa-api.one.blendvision.com/bv/cms/v1/vods';
function approveQa(h) {
  h.api.setConfig('base_url', 'https://qa-api.one.blendvision.com');
  h.api.setConfig('token', 'qa-placeholder-not-a-real-token');
  h.api.setConfig('org_id', 'qa-org-placeholder');
  h.api.configureQaWrites(true);
}
function qaHeaders() { return { Authorization: 'Bearer qa-placeholder-not-a-real-token', 'x-bv-org-id': 'qa-org-placeholder' }; }
const retiredQa=harness();retiredQa.api.setConfig('base_url','https://api.one-qa.kkstream.io');retiredQa.api.setConfig('org_id','synthetic-retired-org');retiredQa.api.setConfig('token','synthetic-retired-token');
assert.throws(()=>retiredQa.api.configureQaWrites(true), /QA/);checks++;
verify(!retiredQa.api.status().qaConfirmed,'Retired QA host cannot receive write confirmation.');
await assert.rejects(retiredQa.window.fetch('https://api.one-qa.kkstream.io/bv/cms/v1/vods',{headers:{Authorization:'Bearer synthetic-retired-token'}}), /目的地/);checks++;
verify(retiredQa.requests.length===0,'Retired endpoint never receives credentials.');
const originalQa = harness();
originalQa.api.setConfig('base_url', 'https://api.one-qa.blendvision.io');
originalQa.api.setConfig('token', 'qa-placeholder-not-a-real-token');
originalQa.api.setConfig('org_id', 'qa-org-placeholder');
verify(originalQa.api.configureQaWrites(true), 'Original QA endpoint must remain supported.');
await originalQa.window.fetch('https://api.one-qa.blendvision.io/bv/cms/v1/vods', { method: 'POST', headers: qaHeaders(), body: '{}' });
verify(originalQa.requests.length === 1, 'Confirmed original QA operation did not reach the mock.');
await assert.rejects(originalQa.window.fetch(prod, { method: 'POST', headers: qaHeaders() }), /阻擋/); checks++;
const h = harness({ initial: { bv_token: 'legacy-placeholder', bv_prod_token: 'legacy-prod-placeholder', bv_org_id: 'saved-org' } });
verify(!h.localStorage.data.has('bv_token') && !h.localStorage.data.has('bv_prod_token'), 'Legacy local secrets were not purged.');
verify(!h.sessionStorage.data.has('bv_token'), 'Legacy session secret was not purged.');
verify(h.api.config('token') === '' && h.api.config('prod_token') === '', 'Legacy secrets must not be restored.');
h.api.setConfig('token', 'memory-placeholder'); h.api.setConfig('prod_token', 'prod-memory-placeholder');
verify(h.api.config('token') === 'memory-placeholder', 'Current-page secret unavailable.');
verify(!h.localStorage.writes.some(([key]) => ['bv_token', 'bv_prod_token'].includes(key)), 'A secret was persisted.');
verify(h.api.config('org_id') === 'saved-org', 'Non-secret settings were lost.');
verify(h.api.status().productionWrites === false && !h.api.status().qaConfirmed, 'Unsafe default write state.');
await h.window.fetch(prod, { headers: { Authorization: 'Bearer prod-memory-placeholder' } });
await h.window.fetch('https://api.one.blendvision.com/bv/cms/v2alpha1/summaries:fetch', {method:'POST',headers:{Authorization:'Bearer prod-memory-placeholder'},body:'{}'});verify(h.requests.at(-1).method==='POST','Exact summary fetch is a read-only POST in Production.');
await assert.rejects(h.window.fetch('https://api.one.blendvision.com/bv/cms/v2alpha1/summaries:generate',{method:'POST',headers:{Authorization:'Bearer prod-memory-placeholder'},body:'{}'}), /阻擋/);checks++;
verify(h.requests.length === 2, 'Production reads must remain available.');
for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
  await assert.rejects(h.window.fetch(prod, { method, headers: { Authorization: 'Bearer prod-memory-placeholder' } }), /阻擋/); checks++;
}
verify(h.requests.length === 2, 'A blocked production write reached the transport.');
await assert.rejects(h.window.fetch(qa, { method: 'POST', headers: qaHeaders() }), /阻擋/); checks++;
for (const origin of ['https://api.one.blendvision.com', 'http://qa-api.one.blendvision.com',
  'https://qa.example.com', 'https://qa-prod.one.blendvision.com', 'https://qa-api.one.blendvision.com:8443']) {
  h.api.setConfig('base_url', origin); assert.throws(() => h.api.configureQaWrites(true), /QA/); checks++;
}
approveQa(h);
await h.window.fetch(qa, { method: 'POST', headers: qaHeaders(), body: '{}' });
verify(h.requests.at(-1).method === 'POST', 'Confirmed QA write failed.');
verify(h.requests.at(-1).redirect === 'error', 'Redirect protection missing.');
await assert.rejects(h.window.fetch(prod, { method: 'PUT', headers: qaHeaders() }), /阻擋/); checks++;
await assert.rejects(h.window.fetch(qa, { method: 'POST', headers: { ...qaHeaders(), 'x-bv-org-id': 'different-org' } }), /阻擋/); checks++;
await assert.rejects(h.window.fetch(qa, { method: 'POST', headers: { ...qaHeaders(), Authorization: 'Bearer different-token' } }), /阻擋/); checks++;
await assert.rejects(h.window.fetch('http://qa-api.one.blendvision.com/x', { headers: qaHeaders() }), /目的地/); checks++;
await assert.rejects(h.window.fetch('https://qa.example.com/x', { headers: qaHeaders() }), /目的地/); checks++;
h.api.setConfig('site_id', 'new-site');
verify(!h.api.status().qaConfirmed, 'Tenant setting change must invalidate QA authorization.');
approveQa(h);
h.element('s-base-url').events.get('input')();
verify(!h.api.status().qaConfirmed, 'Editing connection fields must invalidate QA authorization.');
const upload = 'https://qa-storage.example.net/part?X-Amz-Signature=placeholder-not-a-real-signature';
const uploader = harness({ response: () => new Response(JSON.stringify({ parts: [{ url: upload }] }), { headers: { 'content-type': 'application/json' } }) });
approveQa(uploader);
await assert.rejects(uploader.window.fetch(upload, { method: 'PUT', body: 'placeholder' }), /阻擋/); checks++;
await uploader.window.fetch(qa + ':upload', { method: 'POST', headers: qaHeaders(), body: '{}' });
await uploader.window.fetch(upload, { method: 'PUT', body: 'placeholder' });
verify(uploader.requests.at(-1).url === upload, 'QA-supplied signed upload URL was not accepted.');
await assert.rejects(uploader.window.fetch(upload, { method: 'PUT', headers: qaHeaders(), body: 'placeholder' }), /目的地/); checks++;
const productionUploads = harness({ response: () => new Response(JSON.stringify({ presigned_url: upload }), { headers: { 'content-type': 'application/json' } }) });
approveQa(productionUploads);
await productionUploads.window.fetch(prod, { headers: { Authorization: 'Bearer production-read-placeholder' } });
await assert.rejects(productionUploads.window.fetch(upload, { method: 'PUT', body: 'placeholder' }), /阻擋/); checks++;
const signedProd = 'https://api.one.blendvision.com/bv/cms/v1/vods?X-Amz-Signature=placeholder';
const maliciousUpload = harness({ response: () => new Response(JSON.stringify({ presigned_url: signedProd }), { headers: { 'content-type': 'application/json' } }) });
approveQa(maliciousUpload);
await maliciousUpload.window.fetch(qa + ':upload', { method: 'POST', headers: qaHeaders(), body: '{}' });
await assert.rejects(maliciousUpload.window.fetch(signedProd, { method: 'PUT', body: 'placeholder' }), /阻擋/); checks++;
const redirectedQa = harness({ response: () => {
  const response = new Response(JSON.stringify({ presigned_url: upload }), { headers: { 'content-type': 'application/json' } });
  Object.defineProperty(response, 'url', { value: prod });
  return response;
} });
approveQa(redirectedQa);
await redirectedQa.window.fetch(qa);
await assert.rejects(redirectedQa.window.fetch(upload, { method: 'PUT', body: 'placeholder' }), /阻擋/); checks++;
await h.window.fetch('https://images.example.net/read-only-image');
verify(h.requests.at(-1).redirect === 'follow', 'Non-authenticated read-only image redirects must remain available.');
uploader.api.configureQaWrites(false);
await assert.rejects(uploader.window.fetch(upload, { method: 'PUT', body: 'placeholder' }), /阻擋/); checks++;
h.api.setConfig('prod_token', 'prod-memory-placeholder'); h.element('s-token').value = 'placeholder';
h.events.get('pagehide')();
verify(!h.api.config('token') && !h.api.config('prod_token') && h.element('s-token').value === '', 'Page leave did not clear secrets.');
verify(Object.getOwnPropertyDescriptor(h.window, 'fetch').writable === false, 'Fetch guard can be accidentally replaced.');
verify(Object.isFrozen(h.api), 'Pilot control object is mutable.');
const fresh = harness({ initial: Object.fromEntries(h.localStorage.data) });
verify(!fresh.api.config('token') && !fresh.api.config('prod_token'), 'Secrets survived a fresh page.');
const integration = harness();
const keys = ['token', 'org_id', 'site_id', 'lang', 'base_url', 'sum_format', 'sum_type', 'sum_length', 'prod_token', 'prod_org_id', 'prod_site_id'];
const ids = ['s-token', 's-org-id', 's-site-id', 's-lang', 's-base-url', 's-sum-format', 's-sum-type', 's-sum-length', 's-prod-token', 's-prod-org-id', 's-prod-site-id'];
integration.element('s-token').value = 'qa-placeholder-not-a-real-token';
integration.element('s-org-id').value = 'qa-org-placeholder';
integration.element('s-base-url').value = 'https://qa-api.one.blendvision.com';
integration.element('s-prod-token').value = 'production-read-placeholder';
integration.element('pilot-qa-confirm').checked = true;
const save = html.slice(html.indexOf('function saveSettings(){'), html.indexOf('function loadSettings(){'));
vm.runInNewContext(save + '\nsaveSettings();', { window: integration.window, document: integration.window.document,
  SETTINGS_KEYS: keys, SETTINGS_IDS: ids, setCfg: (key, value) => integration.api.setConfig(key, value),
  toast() {}, updateEnvBadge() {} });
verify(integration.api.status().qaConfirmed, 'Settings save did not preserve an explicit QA confirmation.');
verify(!integration.localStorage.data.has('bv_token') && !integration.localStorage.data.has('bv_prod_token'), 'Settings save persisted secrets.');
verify(!/<script\b[^>]*src=["']https?:/i.test(html), 'External executable dependency remains.');
verify(!/fonts\.googleapis\.com/.test(html), 'External font request remains.');
verify(/function cfg\(k\)\{ return window\.BVPilot\.config\(k\); \}/.test(html), 'Application secret reads bypass the memory store.');
const volatile = harness();
volatile.localStorage.setItem = () => { throw new Error('storage blocked'); };
volatile.api.setConfig('base_url','https://api.one-qa.blendvision.io');
volatile.api.setConfig('org_id','page-org');volatile.api.setConfig('site_id','page-site');
volatile.api.setConfig('token','qa-placeholder-not-a-real-token');
verify(volatile.api.config('org_id')==='page-org'&&volatile.api.config('site_id')==='page-site','Current-page non-secret settings are lost when storage is blocked.');
verify(volatile.api.configureQaWrites(true),'Storage-blocked current-page QA settings cannot be confirmed.');
volatile.localStorage.data.set('bv_org_id','other-tab-org');
verify(volatile.api.config('org_id')==='page-org','Another tab silently changed the active tenant.');
console.log(`Validated ${checks} pilot safety checks with mocked transports only; no external API requests.`);
