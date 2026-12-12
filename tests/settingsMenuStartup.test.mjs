import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/index.ts', import.meta.url), 'utf8');

test('Extensions registration waits for the BC API and runs before slow lock integration startup', () => {
  const wait = source.indexOf('await waitForPreferenceRegistrationApi()');
  const registration = source.indexOf('extensionMenuRegistered = registerSettingsMenu(panel)');
  const runtimeStart = source.indexOf('await runtime.startAll()');
  assert.ok(wait >= 0, 'startup waits for PreferenceRegisterExtensionSetting');
  assert.ok(registration > wait, 'menu registration follows API readiness');
  assert.ok(runtimeStart > registration, 'menu registration precedes the slower game integration startup');
  assert.match(source, /PREFERENCE_API_WAIT_MS = 15_000/);
  assert.match(source, /PreferenceRegisterExtensionSetting was not available/);
});

test('a visible status badge remains after startup and expands from Extensions settings', async () => {
  const panel = await readFile(new URL('../src/ui/panel.ts', import.meta.url), 'utf8');
  const menu = await readFile(new URL('../src/ui/settingsMenu.ts', import.meta.url), 'utf8');
  assert.match(source, /panel\.mount\(!extensionMenuRegistered\)/);
  assert.match(panel, /mount\(expanded = true\)/);
  assert.match(panel, /classList\.contains\("min"\)/);
  assert.match(panel, /windowElement\.classList\.remove\("min"\)/);
  assert.match(menu, /load: \(\) => panel\.mount\(true\)/);
  assert.match(menu, /unload: \(\) => panel\.minimize\(\)/);
});
