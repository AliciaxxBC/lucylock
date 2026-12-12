import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/ui/settingsMenu.ts', import.meta.url), 'utf8');

test('Lucy Lock registers a native Bondage Club Extensions preference', () => {
  assert.match(source, /PreferenceRegisterExtensionSetting/);
  assert.match(source, /Identifier:\s*"LUCY_LOCK"/);
  assert.match(source, /ButtonText:/);
  assert.match(source, /Image:/);
  assert.match(source, /load:\s*\(\)\s*=>\s*panel\.mount\(true\)/);
  assert.match(source, /unload:\s*\(\)\s*=>\s*panel\.minimize\(\)/);
  assert.match(source, /run:\s*\(\)\s*=>\s*undefined/);
  assert.match(source, /resize:\s*\(\)\s*=>\s*panel\.refresh\(\)/);
  assert.match(source, /unload:\s*\(\)\s*=>\s*panel\.minimize\(\)/);
});
