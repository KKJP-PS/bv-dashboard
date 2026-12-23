import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,mkdtempSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {siteFiles,build,deployedContent} from '../scripts/build-public.mjs';
const root=fileURLToPath(new URL('..',import.meta.url));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const record=JSON.parse(readFileSync(resolve(root,'release-source.json')));
for(const [file,value] of Object.entries(record.validatedRuntimeSnapshot))assert.equal(hash(readFileSync(resolve(root,file))),value,file);
function walk(dir,prefix=''){return readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(join(dir,entry.name),prefix+entry.name+'/'):[prefix+entry.name]);}
const temp=mkdtempSync(join(tmpdir(),'bv-public-check-'));
try{
 const output=join(temp,'public');build(output);
 assert.deepEqual(walk(output).sort(),[...siteFiles,'release.json','.nojekyll'].sort());
 const release=JSON.parse(readFileSync(join(output,'release.json')));
 assert.equal(release.version,'2.0');assert.ok(release.authentication.includes('no shared credentials'));assert.ok(release.productionWrites.includes('two-step'));
 for(const file of siteFiles){
  const source=readFileSync(resolve(root,file)),published=readFileSync(join(output,file));
  assert.deepEqual(published,deployedContent(file,source),file);
  assert.equal(hash(source),release.sourceHashes[file]);assert.equal(hash(published),release.publishedHashes[file]);
  assert.doesNotMatch(published.toString(),/glpat-[A-Za-z0-9_.-]{12,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/);
  if(file.endsWith('.js'))new vm.Script(published.toString(),{filename:file});
 }
 const html=readFileSync(join(output,'index.html'),'utf8');
 assert.ok(html.includes('<title>BV Dashboard 2.0</title>'));
 const core=text=>text.slice(text.indexOf('function t(')).split('</script>')[0];
 assert.equal(core(html),core(readFileSync(resolve(root,'index.html'),'utf8')));
 for(const [,attrs,body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi))if(!/src=/.test(attrs)&&body.trim())new vm.Script(body);
 for(const match of html.matchAll(/(?:src|href)="(assets\/[^"?]+)(?:\?[^" ]*)?"/g))assert.ok(siteFiles.includes(match[1]),match[1]);
 assert.doesNotMatch(html,/<script\b[^>]*src=["'](?:https?:)?\/\//i);
 const adapter=readFileSync(join(output,'assets/local-ui.js'),'utf8');
 for(const phrase of ['公開介面 · 個人 token 授權','公開UI · 個人tokenで認証','不提供共用帳密'])assert.ok(adapter.includes(phrase),phrase);
 for(const phrase of ['本機預覽 · 不會部署','成員限定','メンバー限定','GitLab 成員限定'])assert.ok(!adapter.includes(phrase),phrase);
 console.log('Public release: verified '+siteFiles.length+'-file allowlist, snapshot and vendor integrity, bilingual public-access labels, no embedded credential patterns, all scripts and unchanged operation core. No real API calls.');
}finally{rmSync(temp,{recursive:true,force:true});}
