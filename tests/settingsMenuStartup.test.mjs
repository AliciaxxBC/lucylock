import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/index.ts', import.meta.url), 'utf8');

test('Extensions registration retries until BC preference bootstrap is ready without blocking startup', () => {
  const wait = source.indexOf('const preferenceRegistration = waitForPreferenceRegistrationApi()');
  const registration = source.indexOf('registerSettingsMenu(panel)');
  const runtimeStart = source.indexOf('await runtime.startAll()');
  const panelConstruction = source.indexOf('new LucyLockPanel(');
  assert.ok(wait >= 0, 'startup keeps waiting for PreferenceRegisterExtensionSetting');
  assert.ok(registration > wait, 'menu registration follows API readiness');
  assert.ok(runtimeStart > registration, 'runtime starts while registration is pending');
  assert.ok(panelConstruction > 0 && panelConstruction < runtimeStart, 'the panel is ready before runtime services start');
  assert.doesNotMatch(source, /panel\.mount\(false\)/, 'there is no floating panel mounted during startup');
  assert.match(source, /while \(typeof \(globalThis as any\)\.PreferenceRegisterExtensionSetting !== "function"\)/);
});

test('startup is silent on success and keeps machine-readable diagnostics', async () => {
  const panel = await readFile(new URL('../src/ui/panel.ts', import.meta.url), 'utf8');
  const styles = await readFile(new URL('../src/ui/styles.ts', import.meta.url), 'utf8');
  const menu = await readFile(new URL('../src/ui/settingsMenu.ts', import.meta.url), 'utf8');

  assert.match(source, /LucyLockStatus/);
  assert.match(source, /state: "loading"/);
  assert.match(source, /publishStatus\("ready"/);
  assert.match(source, /publishStatus\("error"/);
  assert.match(source, /publishStatus\("warning"/);
  assert.doesNotMatch(source, /showStartupNotice|startupNotice|publishStatus\("working"/);
  assert.doesNotMatch(source, /console\.info\(.*ready/i);
  assert.match(panel, /persistentDisconnects\.push\(this\.integration\.subscribeLocalLockSelection/);
  assert.match(panel, /openFromExtensions\(\)/);
  assert.match(panel, /PreferenceSubscreenExtensionsClear/);
  assert.match(panel, /this\.integration\.createLock\(group, keyholder\)/);
  assert.doesNotMatch(panel, /minimize\(|data-action="min"|panel\.drag/);
  assert.match(styles, /#window\{position:fixed;inset:0;width:100vw;height:100vh/);
  assert.match(styles, /grid-template-columns:258px minmax\(0,1fr\)/);
  assert.match(menu, /load:\s*\(\)\s*=>\s*panel\.openFromExtensions\(\)/);
  assert.match(menu, /unload:\s*\(\)\s*=>\s*panel\.unmount\(\)/);
});
