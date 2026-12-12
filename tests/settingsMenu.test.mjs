import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/ui/settingsMenu.ts', import.meta.url), 'utf8');
const panel = await readFile(new URL('../src/ui/panel.ts', import.meta.url), 'utf8');

test('Lucy Lock registers a native full-screen Bondage Club Extensions screen', () => {
  assert.match(source, /PreferenceRegisterExtensionSetting/);
  assert.match(source, /Identifier:\s*"LUCY_LOCK"/);
  assert.match(source, /ButtonText:/);
  assert.match(source, /Image:/);
  assert.match(source, /load:\s*\(\)\s*=>\s*panel\.openFromExtensions\(\)/);
  assert.match(source, /run:\s*\(\)\s*=>\s*panel\.run\(\)/);
  assert.match(source, /resize:\s*\(\)\s*=>\s*panel\.refresh\(\)/);
  assert.match(source, /unload:\s*\(\)\s*=>\s*panel\.unmount\(\)/);
  assert.match(source, /exit:\s*\(\)\s*=>\s*false/);
  assert.match(panel, /PreferenceSubscreenExtensionsClear/);
  assert.match(panel, /openFromExtensions\(\)/);
  assert.match(panel, /closeScreen\(\)/);
});
