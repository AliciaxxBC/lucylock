import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = async path => readFile(new URL(path, import.meta.url), 'utf8');
const [entry, sdk, integration, asset, runtime, adapter, build] = await Promise.all([
  read('../src/index.ts'),
  read('../src/platform/ModHooks.ts'),
  read('../src/platform/LockIntegration.ts'),
  read('../src/platform/LucyAsset.ts'),
  read('../src/runtime/RuntimeManager.ts'),
  read('../src/platform/BondageClubAdapter.ts'),
  read('../scripts/build.mjs')
]);

test('Lucy registers with the BC Mod SDK before waiting for player login', () => {
  const bootStart = entry.indexOf('async function boot()');
  const register = entry.indexOf('registerLucyMod();', bootStart);
  const waitForPlayer = entry.indexOf('await waitForLoggedInPlayer(adapter);', bootStart);
  assert.ok(register >= 0, 'boot must register Lucy with the Mod SDK');
  assert.ok(waitForPlayer > register, 'Installed Mods registration must happen before login/player readiness');
  assert.match(sdk, /candidate\?\.default\?\.registerMod/);
  assert.match(sdk, /name: "Lucy Lock"/);
  assert.match(sdk, /bcModSdk\.getModsInfo\(\)/);
  assert.doesNotMatch(sdk, /allowReplace:\s*true/);
});

test('the actual padlock asset is registered before integration API preflight', () => {
  const assetRegistration = integration.indexOf('await registerLucyPadlockAsset();');
  const preflight = integration.indexOf('for (const [name, value] of [');
  assert.ok(assetRegistration >= 0);
  assert.ok(preflight > assetRegistration, 'asset registration must not be skipped by later API validation');
  assert.match(asset, /AssetGet\("Female3DCG", "ItemMisc", LUCY_PADLOCK_ASSET\)/);
  assert.match(asset, /did not register the LucyLock ItemMisc asset/);
  assert.match(asset, /IsLock: true/);
  assert.match(asset, /InventoryAdd\(game\.Player, LUCY_PADLOCK_ASSET, "ItemMisc"\)/);
  assert.doesNotMatch(asset, /console\.info/);
  assert.doesNotMatch(integration, /console\.info/);
});

test('the checked-in Lucy lock image is included in the browser bundle', () => {
  assert.match(asset, /\.\.\/\.\.\/assets\/lucy-lock\.svg/);
  assert.match(build, /loader:\s*\{\s*"\.svg":\s*"dataurl"\s*\}/);
});

test('padlock display methods follow Divine for descriptions, preview icons, and permission toggles', () => {
  assert.match(asset, /AssetBuildDescription/);
  assert.match(asset, /ElementButton\._ParseIcons/);
  assert.match(asset, /tooltipEntry\.textContent = APP_NAME/);
  assert.match(integration, /InventoryTogglePermission/);
  assert.match(integration, /DialogInventoryAdd/);
  assert.match(integration, /DialogGetLockIcon/);
  assert.match(integration, /this\.canSelectLocalLock\(target, group\)/);
  assert.match(integration, /subscribeLocalLockSelection/);
  assert.match(integration, /this\.localLockSelectionListeners/);
});

test('integration errors preserve Installed Mods metadata and expose the underlying failure', () => {
  assert.match(integration, /Could not retain the Installed Mods entry after integration startup failed/);
  assert.match(runtime, /failures\.push\(`\$\{name\}: \$\{detail\}`\)/);
});

test('login readiness follows Divine and does not expire while the player is still pre-login', () => {
  assert.match(adapter, /waitForPlayer\(timeoutMs = Number\.POSITIVE_INFINITY\)/);
  assert.match(adapter, /this\.game\.Player\.ExtensionSettings\) return/);
  assert.doesNotMatch(adapter, /Player\.ExtensionSettings && this\.game\.LZString/);
  assert.match(entry, /ServerIsLoggedInAsync/);
});


test('self padlock selection is not blocked by Divine-external CanInteract gating', async () => {
  const remoteStart = integration.indexOf('private canRequestRemoteLock(target: any)');
  const localStart = integration.indexOf('private canSelectLocalLock(');
  const localEnd = integration.indexOf('private sendRemoteLockRequest(target: any, itemOrGroup: any)', localStart);
  assert.ok(remoteStart >= 0 && localStart > remoteStart && localEnd > localStart);
  const remoteEligibility = integration.slice(remoteStart, localStart);
  const localEligibility = integration.slice(localStart, localEnd).split(String.fromCharCode(10)).filter(line => !line.trim().startsWith('//')).join(String.fromCharCode(10));
  assert.ok(remoteEligibility.includes('playerCanInteract()'));
  assert.ok(!localEligibility.includes('playerCanInteract()'));
  assert.ok(!localEligibility.includes('CanInteract'));
});


test('native self-picker visibility is not blocked by focus checks or wearer CanInteract', () => {
  const permissionStart = integration.indexOf('hookGameFunction("InventoryIsPermissionBlocked"');
  const dialogStart = integration.indexOf('hookGameFunctionIfAvailable("DialogInventoryAdd"');
  const toggleStart = integration.indexOf('hookGameFunctionIfAvailable("InventoryTogglePermission"');
  const inventoryLock = integration.slice(integration.indexOf('private installLockHooks()'), permissionStart);
  const permissions = integration.slice(permissionStart, dialogStart);
  const dialog = integration.slice(dialogStart, toggleStart);
  assert.match(inventoryLock, /this\.canSelectLocalLock\(target, group\)/);
  assert.match(permissions, /if \(target\?\.IsPlayer\?\.\(\)\) \{[\s\S]*?return false;/);
  assert.match(dialog, /target\?\.IsPlayer\?\.\(\)[\s\S]*?\?\s*true\s*:\s*this\.canRequestRemoteLock\(target\)/);
});
