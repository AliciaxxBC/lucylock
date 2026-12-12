import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/index.ts', import.meta.url), 'utf8');

test('Extensions registration retries until BC preference bootstrap is ready without blocking startup', () => {
  const wait = source.indexOf('const preferenceRegistration = waitForPreferenceRegistrationApi()');
  const registration = source.indexOf('registerSettingsMenu(panel)');
  const runtimeStart = source.indexOf('await runtime.startAll()');
  const badgeMount = source.indexOf('panel.mount(false)');
  assert.ok(wait >= 0, 'startup keeps waiting for PreferenceRegisterExtensionSetting');
  assert.ok(registration > wait, 'menu registration follows API readiness');
  assert.ok(runtimeStart > registration, 'runtime starts while registration is pending');
  assert.ok(badgeMount > 0 && badgeMount < runtimeStart, 'visible badge mounts before slow integration startup');
  assert.match(source, /while \(typeof \(globalThis as any\)\.PreferenceRegisterExtensionSetting !== "function"\)/);
});

test('startup reports actual readiness and exposes a dismissible confirmation', async () => {
  const notice = await readFile(new URL('../src/ui/startupNotice.ts', import.meta.url), 'utf8');
  const panel = await readFile(new URL('../src/ui/panel.ts', import.meta.url), 'utf8');
  const styles = await readFile(new URL('../src/ui/styles.ts', import.meta.url), 'utf8');
  const menu = await readFile(new URL('../src/ui/settingsMenu.ts', import.meta.url), 'utf8');

  assert.match(source, /publishStatus\("loading"/);
  assert.match(source, /publishStatus\(\s*"working"/);
  assert.match(source, /integration\.isReady\(\) && preferencesRegistered/);
  assert.match(source, /publishStatus\(\s*"error"/);
  assert.match(source, /LucyLockStatus/);
  assert.match(notice, /Lucy Lock is working/);
  assert.match(notice, />Close</);
  assert.match(notice, /Open Lucy Lock/);
  assert.match(panel, /mount\(expanded = true\)/);
  assert.match(panel, /classList\.contains\("min"\)/);
  assert.match(panel, /windowElement\.classList\.remove\("min"\)/);
  assert.match(styles, /:host\{all:initial;position:fixed;inset:0;pointer-events:none/);
  assert.match(styles, /#window\{position:fixed;z-index:2147483647;pointer-events:auto/);
  assert.match(menu, /register\.call\(globalThis/);
  assert.match(menu, /load: \(\) => panel\.mount\(true\)/);
  assert.match(menu, /unload: \(\) => panel\.minimize\(\)/);
  assert.match(panel, /subscribeLocalLockSelection/);
  assert.match(panel, /this\.requestedGroup === slot\.group/);
});
