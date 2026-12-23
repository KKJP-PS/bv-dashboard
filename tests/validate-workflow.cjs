const assert=require('node:assert/strict'),fs=require('node:fs');
const ci=fs.readFileSync('.github/workflows/pages.yml','utf8');
for(const part of ['contents: read','runs-on: ubuntu-latest',"node-version: '22'",'node tests/run-release.cjs','node tests/validate-public.mjs','node scripts/build-public.mjs','path: public','needs: validate','pages: write','id-token: write'])assert.ok(ci.includes(part),part);
assert.ok(ci.includes("if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'"));
for(const line of ci.split('\n').filter(line=>line.includes('uses:')))assert.match(line,/actions\/[a-z-]+@[a-f0-9]{40}/);
assert.doesNotMatch(ci,/pull_request_target|secrets\.|GH_TOKEN|GITHUB_TOKEN|glpat-|ghp_/);
console.log('Workflow validation passed: pinned official actions, main-only Pages deployment, least permissions and no static credentials.');
