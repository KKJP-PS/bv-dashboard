import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const siteFiles = ['index.html', 'assets/cpm-review-model.js', 'assets/cpm-sop.js', 'assets/cpm-review-ui.js', 'assets/cpm-operation-results.js', 'assets/cpm-review.css',
  'assets/navigation-ui.js', 'assets/navigation-ui.css', 'assets/cpm-vod-guide.js', 'assets/cpm-vod-guide.css', 'assets/cpm-vod-actions.js', 'assets/cpm-vod-actions.css', 'assets/pilot-safety.js', 'assets/profile-model.js', 'assets/legacy-i18n.js',
  'assets/local-ui.js', 'assets/local-ui.css', 'assets/readability-ui.css',
  'assets/cpm-ui.js', 'assets/cpm-ui.css', 'assets/media-ui.js', 'assets/media-ui.css',
  'assets/completion-scanner.js', 'assets/completion-model.js', 'assets/completion-ui.js',
  'user-guide.html', 'assets/guide/settings.png', 'assets/guide/production-review.png', 'assets/guide/production-verify.png',
  'assets/vendor/jszip-3.10.1.min.js', 'assets/vendor/JSZIP-LICENSE.markdown', 'assets/vendor/provenance.json'];
const root = fileURLToPath(new URL('..', import.meta.url));
const hash = contents => createHash('sha256').update(contents).digest('hex');
const expectedVendor = {
  'assets/vendor/jszip-3.10.1.min.js': 'acc7e41455a80765b5fd9c7ee1b8078a6d160bbbca455aeae854de65c947d59e',
  'assets/vendor/JSZIP-LICENSE.markdown': '566c953c6090b1218ca6217dd7359d45dde46581968586dc607d59a78af6a9c4'
};
export function deployedContent(file, bytes) {
  if(file.endsWith('.png'))return bytes;
  let text = bytes.toString('utf8');
  if (file === 'index.html') {
    assert.ok(text.includes('<title>BV Dashboard · Local Preview</title>'));
    text = text.replace('<title>BV Dashboard · Local Preview</title>', '<title>BV Dashboard 2.0</title>');
    text = text.replace('本機預覽 · 不會部署', '公開介面 · 個人 token 授權');
  }
  if (file === 'assets/local-ui.js') {
    const replacements = new Map([
      ['本機預覽 · 不會部署', '公開介面 · 個人 token 授權'],
      ['ローカルプレビュー · 配信しません', '公開UI · 個人tokenで認証'],
      ['LOCAL PREVIEW / INTERNAL PILOT', 'BV DASHBOARD 2.0'],
      ['本機改版狀態', '版本 2.0'], ['ローカル改版の状態', 'バージョン 2.0'],
      ['這是獨立本機版本，不會推送、部署或合併。', '此介面公開；API 操作使用你自己的 token，不提供共用帳密。'],
      ['独立したローカル版です。push・配信・merge は行いません。', 'UI は公開されています。API 操作には自分の token を使い、共通認証情報はありません。'],
      ['UI PREVIEW · 核心程式保留', 'VERSION 2.0 · 核心程式保留'],
      ['UI PREVIEW · コアコード維持', 'VERSION 2.0 · コアコード維持']
    ]);
    for (const [before, after] of replacements) {
      assert.ok(text.includes(before), `Missing deployment label: ${before}`);
      text = text.split(before).join(after);
    }
  }
  return Buffer.from(text);
}
function walk(directory, prefix = '') {
  return readdirSync(directory, {withFileTypes: true}).flatMap(entry => entry.isDirectory()
    ? walk(resolve(directory, entry.name), prefix + entry.name + '/') : [prefix + entry.name]);
}
export function build(output) {
  output = resolve(output);
  assert.notEqual(output, resolve(root), 'Never overwrite the source directory.');
  assert.ok(!output.startsWith(resolve(root, 'assets') + '/'), 'Never build inside source assets.');
  if (existsSync(output)) {
    assert.ok(!lstatSync(output).isSymbolicLink());
    assert.ok(walk(output).every(file => [...siteFiles, 'release.json', '.nojekyll'].includes(file)), 'Output contains unrelated files; not modifying them.');
  }
  const html = readFileSync(resolve(root, 'index.html'), 'utf8');
  assert.match(html, /<script src="assets\/pilot-safety\.js(?:\?[^" ]*)?"><\/script>/);
  assert.doesNotMatch(html, /<script\b[^>]*src\s*=\s*["'](?:https?:)?\/\//i);
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
  const sources = {}, published = {};
  for (const file of siteFiles) {
    const source = resolve(root, file);
    assert.ok(lstatSync(source).isFile() && !lstatSync(source).isSymbolicLink(), file);
    const bytes = readFileSync(source);
    assert.ok(!/glpat-[A-Za-z0-9_.-]{12,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(bytes.toString('utf8')), 'Credential-like material must not enter Pages.');
    if (expectedVendor[file]) assert.equal(hash(bytes), expectedVendor[file]);
    const content = deployedContent(file, bytes), target = resolve(output, file);
    mkdirSync(dirname(target), {recursive: true});
    writeFileSync(target, content);
    sources[file] = hash(bytes); published[file] = hash(content);
  }
  const commit = process.env.CI_COMMIT_SHA || execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
  assert.match(commit, /^[a-f0-9]{40,64}$/);
  writeFileSync(resolve(output, 'release.json'), JSON.stringify({name: 'BV Dashboard', version: '2.0', productionWrites: 'two-step per command, exact Org confirmation, max 10 minutes', commit, authentication: 'public interface; user-supplied API token; no shared credentials', sourceHashes: sources, publishedHashes: published}, null, 2) + '\n');
  writeFileSync(resolve(output, '.nojekyll'), '');
  console.log(`Prepared ${siteFiles.length} allowlisted static files plus release metadata; no credentials, tests, logs or local server scripts.`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  assert.ok(args.length === 0 || (args.length === 2 && args[0] === '--output'));
  build(args[1] || resolve(root, 'public'));
}
