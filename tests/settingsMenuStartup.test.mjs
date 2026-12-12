import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/index.ts', import.meta.url), 'utf8');

test('Extensions registration retries until BC preference bootstrap is ready without blocking startup', () => {
  const wait = source.indexOf('void waitForPreferenceRegistrationApi().then');
  const registration = source.indexOf('registerSettingsMenu(panel)');
  const runtimeStart = source.indexOf('await runtime.startAll()');
  const badgeMount = source.indexOf('panel.mount(false)');
  assert.ok(wait >= 0, 'startup keeps waiting for PreferenceRegisterExtensionSetting');
  assert.ok(registration > wait, 'menu registration follows API readiness');
  assert.ok(runtimeStart > registration, 'runtime starts after registration has been scheduled');
  assert.ok(badgeMount > 0 && badgeMount < runtimeStart, 'visible badge mounts before slow integration startup');
  assert.match(source, /while \(typeof \(globalThis as any\)\.PreferenceRegisterExtensionSetting !== "function"\)/);
});

test('a visible status badge remains after startup and expands from Extensions settings', async () => {
  const panel = await readFile(new URL('../src/ui/panel.ts', import.meta.url), 'utf8');
  const menu = await readFile(new URL('../src/ui/settingsMenu.ts', import.meta.url), 'utf8');
  assert.match(source, /panel\.mount\(!extensionMenuRegistered\)/);
  assert.match(panel, /mount\(expanded = true\)/);
  assert.match(panel, /classList\.contains\("min"\)/);
  assert.match(panel, /windowElement\.classList\.remove\("min"\)/);
  assert.match(menu, /register\.call\(globalThis/);
  assert.match(menu, /load: \(\) => panel\.mount\(true\)/);
  assert.match(menu, /unload: \(\) => panel\.minimize\(\)/);
  assert.match(panel, /subscribeLocalLockSelection/);
  assert.match(panel, /this\.requestedGroup === slot\.group/);
});
