import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const loader = await readFile(new URL('../lucy-lock.user.js', import.meta.url), 'utf8');
const workflow = await readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');

test('main userscript installs on Bondage Club and updates from the main branch', () => {
  assert.match(loader, /@name\s+Lucy Lock\b/);
  assert.match(loader, /@version\s+0\.2\.5/);
  assert.match(loader, /@include\s+\/\^https:/);
  const includeLine = loader.split(/\r?\n/).find(line => line.trim().startsWith('// @include'));
  assert.ok(includeLine, 'userscript include rule must exist');
  const includeValue = includeLine.slice(includeLine.indexOf('@include') + '@include'.length).trim();
  const openingSlash = includeValue.indexOf('/');
  const closingSlash = includeValue.lastIndexOf('/');
  assert.ok(openingSlash >= 0 && closingSlash > openingSlash, 'userscript include rule must be a regular expression');
  const hostPattern = new RegExp(includeValue.slice(openingSlash + 1, closingSlash), includeValue.slice(closingSlash + 1));
  for (const url of [
    'https://www.bondageprojects.elementfx.com/R123/',
    'https://www.bondage-europe.com/R123/',
    'https://www.bondageeurope.com/R123/',
    'https://www.bondageprojects.com/R123/',
    'https://www.bondage-asia.com/club/R123/'
  ]) assert.ok(hostPattern.test(url), `Lucy loader should match ${url}`);
  assert.ok(loader.split(/\r?\n/).some(line =>
    line.trim().startsWith("// @exclude") && line.includes("*://*/changelog.html*")
  ));
  assert.match(loader, /@inject-into\s+page/);
  assert.match(loader, /@grant\s+none/);
  assert.match(loader, /@updateURL\s+https:\/\/raw\.githubusercontent\.com\/AliciaxxBC\/lucylock\/main\/lucy-lock\.user\.js/);
  assert.match(loader, /@downloadURL\s+https:\/\/raw\.githubusercontent\.com\/AliciaxxBC\/lucylock\/main\/lucy-lock\.user\.js/);
  assert.match(loader, /https:\/\/raw\.githubusercontent\.com\/AliciaxxBC\/lucylock\/main\/dist\/bundle\.js/);
});

test('CI publishes a tested bundle and ignores bundle-only follow-up pushes', () => {
  assert.match(workflow, /paths-ignore:\s*\n\s*- "dist\/\*\*"/);
  assert.match(workflow, /npm run check/);
  assert.match(workflow, /if: github\.event_name == 'push'/);
  assert.match(workflow, /git add -f dist\/bundle\.js dist\/bundle\.js\.map/);
  assert.match(workflow, /git push origin "HEAD:\$\{GITHUB_REF_NAME\}"/);
});
