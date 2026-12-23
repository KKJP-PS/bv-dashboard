import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root = fileURLToPath(new URL('..', import.meta.url));
const files = ["index.html"];
let scripts = 0;
for (const file of files) {
  const html = readFileSync(resolve(root, file), 'utf8');
  assert.match(html, /<html\b/i, `${file}: missing HTML`);
  assert.match(html, /<\/html\s*>/i, `${file}: missing closing HTML`);
  for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const source = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
    const type = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i)?.[1];
    if (type && !['text/javascript', 'application/javascript'].includes(type)) continue;
    if (source) {
      if (/^(?:https?:)?\/\//i.test(source)) continue;
      const path = resolve(root, dirname(file), source.split('?')[0]);
      assert.ok(existsSync(path), `${file}: missing ${source}`);
      new vm.Script(readFileSync(path, 'utf8'), { filename: path });
    } else if (code.trim()) {
      new vm.Script(code, { filename: `${file}:inline` });
    }
    scripts++;
  }
}
console.log(`Validated ${files.length} HTML files and ${scripts} scripts (parse only; no API calls).`);
