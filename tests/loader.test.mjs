import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const loader = await readFile(new URL('../lucy-lock.user.js', import.meta.url), 'utf8');
const workflow = await readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');

test('development userscript installs from and updates against the foundation branch', () => {
  assert.match(loader, /@name\s+Lucy Lock \(Development\)/);
  assert.match(loader, /@version\s+0\.2\.1/);
  assert.match(loader, /@inject-into\s+page/);
  assert.match(loader, /@grant\s+none/);
  assert.match(loader, /@updateURL\s+https:\/\/raw\.githubusercontent\.com\/AliciaxxBC\/lucylock\/foundation\/0\.1\.0\/lucy-lock\.user\.js/);
  assert.match(loader, /@downloadURL\s+https:\/\/raw\.githubusercontent\.com\/AliciaxxBC\/lucylock\/foundation\/0\.1\.0\/lucy-lock\.user\.js/);
  assert.match(loader, /https:\/\/raw\.githubusercontent\.com\/AliciaxxBC\/lucylock\/foundation\/0\.1\.0\/dist\/bundle\.js/);
});

test('development CI publishes a tested bundle and ignores bundle-only follow-up pushes', () => {
  assert.match(workflow, /paths-ignore:\s*\n\s*- "dist\/\*\*"/);
  assert.match(workflow, /npm run check/);
  assert.match(workflow, /git add -f dist\/bundle\.js dist\/bundle\.js\.map/);
  assert.match(workflow, /git push origin "HEAD:\$\{GITHUB_REF_NAME\}"/);
});
