import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const start=html.indexOf('function t(');
assert.ok(start>=0,'Original core entry is missing');
const core=html.slice(start).split('</script>')[0];
assert.equal(createHash('sha256').update(core).digest('hex'),'ac63a75c24de855175883498de28d7a61fbac06387343888294298ba150d0c41','Original core differs from internal pilot commit 97887ee');
console.log('Original inline core exactly matches commit 97887ee (SHA-256). No API calls.');
