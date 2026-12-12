import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const loader = await readFile(new URL('../lucy-lock.user.js', import.meta.url), 'utf8');
const workflow = await readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');

test('main userscript installs on Bondage Club and loads a JavaScript-hosted runtime', () => {
  assert.ok(loader.includes('// @name         Lucy Lock'));
  assert.ok(loader.includes('// @namespace    https://github.com/AliciaxxBC/lucylock'));
  assert.ok(loader.includes('// @version      0.3.0'));

  const expectedMatches = [
    'https://bondageprojects.elementfx.com/*',
    'https://www.bondageprojects.elementfx.com/*',
    'https://*.bondageprojects.elementfx.com/*',
    'https://bondage-europe.com/*',
    'https://www.bondage-europe.com/*',
    'https://*.bondage-europe.com/*',
    'https://bondageeurope.com/*',
    'https://www.bondageeurope.com/*',
    'https://*.bondageeurope.com/*',
    'https://bondage-asia.com/*',
    'https://www.bondage-asia.com/*',
    'https://*.bondage-asia.com/*',
    'https://bondageprojects.com/*',
    'https://www.bondageprojects.com/*',
    'https://*.bondageprojects.com/*'
  ];
  const matchLines = loader.split(/\r?\n/).filter(line => line.trim().startsWith('// @match'));
  for (const match of expectedMatches) {
    assert.ok(matchLines.some(line => line.includes(match)), 'Lucy loader should include @match ' + match);
  }
  for (const url of [
    'https://www.bondageprojects.elementfx.com/R123/',
    'https://www.bondage-europe.com/R123/',
    'https://www.bondageeurope.com/R123/',
    'https://www.bondageprojects.com/R123/',
    'https://www.bondage-asia.com/club/R123/'
  ]) {
    const host = new URL(url).host;
    assert.ok(matchLines.some(line => line.includes('https://' + host + '/*')), 'Lucy loader should match ' + url);
  }

  assert.ok(loader.includes('// @exclude      *://*/changelog.html*'));
  assert.ok(loader.includes('// @inject-into  page'));
  assert.ok(loader.includes('// @grant        none'));
  assert.ok(loader.includes('@updateURL    https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js'));
  assert.ok(loader.includes('@downloadURL  https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js'));
  assert.ok(loader.includes('https://cdn.jsdelivr.net/gh/AliciaxxBC/lucylock@main/dist/bundle.js'));
  assert.ok(loader.includes('Date.now()'));
  assert.ok(loader.includes('script.crossOrigin = "anonymous"'));
  assert.ok(loader.includes('setTimeout(function () { load(1); }, 2000)'));
  assert.ok(loader.includes('attempt < 4'));
  assert.ok(loader.includes('Lucy Lock could not load'));
  assert.ok(!loader.includes('raw.githubusercontent.com/AliciaxxBC/lucylock/main/dist/bundle.js'));
  assert.ok(!loader.includes('console.info('));
});

test('CI publishes a tested bundle and ignores bundle-only follow-up pushes', () => {
  assert.ok(workflow.includes('paths-ignore:'));
  assert.ok(workflow.includes('- "dist/**"'));
  assert.ok(workflow.includes('npm run check'));
  assert.ok(workflow.includes("if: github.event_name == 'push'"));
  assert.ok(workflow.includes('git add -f dist/bundle.js dist/bundle.js.map'));
  assert.ok(workflow.includes('git push origin "HEAD:'));
  assert.ok(workflow.includes('GITHUB_REF_NAME'));
});
