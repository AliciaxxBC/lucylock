# Lucy Lock — Project Status and Development Plan

**Reviewed:** 12 December 2026  
**Development version:** 0.2.7  
**Repository:** [AliciaxxBC/lucylock](https://github.com/AliciaxxBC/lucylock)  
**Reference implementation:** [Stro0dle/divine-padlock](https://github.com/Stro0dle/divine-padlock)

## Project objective

Build a robust Bondage Club padlock extension with a single designated keyholder, no normal Bondage Club owner unlock exception, room-aware application and handoff requests, tamper detection/recovery, and a native entry in Bondage Club's Preferences > Extensions page.

The key policy is:

- The wearer can assign a single keyholder when applying Lucy Lock.
- An eligible room member can request to apply Lucy Lock and receive the sole key.
- The wearer must explicitly approve that remote request. The lock is created on the wearer's own client; the requester never locally edits the wearer's appearance.
- The designated keyholder is the only ordinary unlocker.
- The wearer and the wearer's current Bondage Club owner do not get an unlock exception. Ownership is checked again when sensitive actions are attempted.
- The official Bondage Club safeword remains available.

## Repository layout and architecture

| Area | Responsibility |
|---|---|
| `src/core/` | Pure lock registry, permission rules, validation, integrity and audit |
| `src/features/padlock/` | Padlock business logic and persisted lock-state operations |
| `src/platform/BondageClubAdapter.ts` | Defensive adapter around Bondage Club globals and inventory APIs |
| `src/platform/LucyAsset.ts` | Custom Lucy padlock asset, icon and item display hooks |
| `src/platform/LockIntegration.ts` | Live game hooks, lock application, room messaging, unlock guards, item reconciliation and safeword handling |
| `src/platform/LockNetwork.ts` | Sanitised room lock snapshots and accepted handoff/manager messages |
| `src/platform/HiddenMessaging.ts` | Directed hidden-room messages used for requests and key operations |
| `src/storage/` | Bondage Club ExtensionSettings, browser mirror, backup and sanitisation |
| `src/runtime/` | Service lifecycle and persistent-state watchdog |
| `src/ui/` | Shadow DOM panel and native BC Extensions-page registration |
| `tests/` | TypeScript-backed unit and mocked integration tests |
| `scripts/build.mjs` | Browser IIFE build |
| `lucy-lock.user.js` | Violentmonkey/Tampermonkey loader |

The implementation is intentionally split between pure rules and Bondage Club integration. New policy should live in `src/core/`; new UI belongs in `src/ui/`; game globals and hooks should be contained in `src/platform/`.

## What already existed at the start of this audit

- A custom `ItemMisc` Lucy padlock asset backed by Bondage Club's native `ExclusivePadlock`.
- Lock drafts, activation, saved item snapshots, sole-keyholder policy, managers and accepted handoffs.
- Owner and wearer checks in the unlock policy.
- Hooks around unlock, replacement/removal, appearance updates, direct packets, release helpers and relevant commands.
- Bounded inventory repair, grace periods and cooldowns.
- Explicit bypass for the official Bondage Club safeword, followed by lock-registry release.
- Hidden room messaging and sanitised remote lock snapshots.
- Bondage Club ExtensionSettings plus browser localStorage mirror/backup, integrity watchdog and hash-linked audit events.
- Pink Shadow DOM panel for Home, Locks, Key, Access and Log.

## Audit findings and changes in this development branch

### 1. Missing native Extensions page entry — addressed in code

**Finding:** Lucy mounted a floating panel from startup but did not call `PreferenceRegisterExtensionSetting`. Divine registers its settings page using that Bondage Club API and provides `load`, `run`, `click`, `resize`, `unload` and `exit` callbacks.

**Change:** Added `src/ui/settingsMenu.ts` and registered Lucy from `src/index.ts`. The Shadow DOM panel mounts when the BC extension page loads, refreshes from its lifecycle callbacks, and unmounts on close. A floating fallback remains for environments without the preference API.

**Still to verify:** The actual entry and image rendering in the live BC Preferences > Extensions page.

### 2. Lucy asset blocked for other characters — addressed in code, live test pending

**Finding:** The previous `InventoryIsPermissionBlocked` hook blocked Lucy's asset for every non-player target. `InventoryLock` also refused non-player targets. This made the normal remote application menu path unavailable.

**Change:** Eligible room members may now see/select Lucy Lock on another character's currently worn, unlocked item. That selection sends a directed hidden request to the wearer; it never changes the remote character's appearance on the requester's client.

**Still to verify:** Menu visibility and BC's exact `InventoryLock` call sequence in the live client.

### 3. No applier/request lifecycle — addressed in code, live test pending

**Finding:** The old wearer-side creation path set `appliedBy` to the wearer and accepted only local lock application. There was no private request/approval protocol for the person who wanted to apply the lock.

**Change:** Added `lock:request` and `lock:result` room packets, bounded pending requests, a 90-second expiry, requester identity checks and approve/decline UI. The wearer applies the lock locally after approval and designates the requester as sole keyholder. The original applier is persisted separately in the marked item properties and preserved through compression/decompression and item restoration.

**Still to verify:** Two-client request, decline, accept, disconnect and invalid/expired request behaviour.

### 4. Clearing local registry data — partially mitigated; client threat model remains

**Finding:** Lucy's saved registry is stored in Bondage Club `Player.ExtensionSettings` and a browser localStorage mirror/backup. The watchdog's trusted baseline is held in the running client. If a player controls that client, they can change data and code; clearing both persistent registry locations and reloading also discards the previous in-memory baseline.

**Change:** Added startup recovery from the BC-synchronised item marker: when a marked Lucy item remains equipped but the registry record is missing, Lucy rebuilds the record and snapshot from the current item and keyholder marker. Enforcement hooks also recognise marked Lucy items when a registry record is absent. Item restoration preserves the original applier marker.

**Limit:** If the user also removes/falsifies the item marker or disables/modifies the userscript, a client-only extension cannot guarantee enforcement. The Bondage Club server does not treat Lucy's JavaScript registry as a separate trusted authority. The extension therefore improves detection, recovery and resistance to casual tampering; it cannot promise an unbreakable lock.

**Still to verify:** Clear only ExtensionSettings, clear only localStorage, clear both registry locations while leaving the marker, reload, and confirm that the record is reconstructed and the current owner still cannot unlock.

### 5. Existing owner-exclusion policy — present, retained

The core permission model already rejects the wearer and BC owner as ordinary sole-key unlockers. Dynamic checks also re-evaluate current ownership at sensitive actions. The new remote request path rejects a requester who is the wearer's owner, and it rejects the current owner as a sole-key assignment. The new item marker fallback uses the current target owner when the normal registry record is missing.

### 7. CI baseline failure — addressed in code, pipeline pending

The latest main-branch CI run at audit time failed one of 38 tests: a regular expression in `tests/loader.test.mjs` did not match the literal `*://*/changelog.html*` userscript exclusion, although the metadata line was present. The other 37 tests passed. The assertion has been changed to inspect the actual metadata line, and the loader version assertion has been moved to 0.2.7.

New mocked/static checks were added for the native Extensions registration, remote request/approval wiring, applier marker preservation and registry-loss recovery.

### 6. Mod SDK metadata registration and native asset visibility — corrected in 0.2.7

**Finding:** Lucy previously registered with the Bondage Club Mod SDK only after `Player.MemberNumber` and `Player.ExtensionSettings` were ready. Divine registers its mod metadata synchronously in its bootstrap before waiting for login. Lucy also ran strict integration API validation before attempting to register its custom `ItemMisc` asset, so a missing optional/late game API could prevent the lock asset from being registered at all.

**Change:** Lucy registers its Mod SDK metadata during userscript boot, before the player-data wait, and uses the same CommonJS/default-export resolver and `registerMod({ name, fullName, version, repository })` shape as Divine. The SDK exposes that data through `window.bcModSdk.getModsInfo()`; the SDK itself does not create an Installed Mods screen. Integration startup registers and verifies the native `LucyLock` asset and now also adds it to the player's `ItemMisc` inventory, matching Divine's step required for the native padlock picker. The item-menu hooks allow eligible local selection and open the wearer-side keyholder form; remote selection remains a private approval request.

**Still to verify:** The SDK metadata can be checked with `window.bcModSdk.getModsInfo()`. Whether a separate Installed Mods screen displays it depends on UI supplied by the game or another extension. The native padlock picker and Preferences > Extensions entry still require live BC verification.

### 8. Visible startup and preference registration resilience — 0.2.7

**Finding:** The previous panel only mounted as a fallback when native Extensions registration failed. When Extensions registration succeeded, users had no visible sign that the client bundle had started unless they opened the Extensions screen. The padlock asset was also passed to `InventoryAdd`, which treats it as an inventory item rather than registering it solely as a native lock asset. The checked-in SVG was duplicated as an inline string instead of being consumed by the build.

**Change:** The panel leaves a small clickable status badge visible as soon as player data is ready, expands from Preferences > Extensions, and shows the startup failure reason. The player readiness gate now matches Divine and does not wait for LZString; the storage adapter checks BC sync prerequisites separately. Preferences registration continues retrying if its API appears later instead of expiring after a 15-second window. The existing `assets/lucy-lock.svg` is bundled as a data URL for previews and the Extensions entry. The main loader and bundle version are 0.2.7.

**Build pipeline:** The unused GitHub Pages workflow was removed because it failed when Pages was not enabled. The main-branch CI workflow already builds and commits the tested `dist/bundle.js` used by the loader.

## Feature goals and staged roadmap

### Stage A — foundation and integration (current development branch)

- [x] Native padlock asset and standard base-lock integration.
- [x] Single-keyholder policy and no normal wearer/BC-owner unlock exception.
- [x] Safeword bypass and release reconciliation.
- [x] Unlock, removal, replacement, appearance and command guards.
- [x] Local lock record, item snapshot, backup and audit trail.
- [x] Hidden room messaging, remote snapshots and key handoffs.
- [x] Native Preferences > Extensions registration.
- [x] Pre-login Bondage Club Mod SDK metadata registration, verified with `getModsInfo()`.
- [x] Asset-first startup, post-AssetAdd verification, native `InventoryAdd` exposure, and Divine-style padlock preview/permission hooks.
- [x] Remote lock request with explicit wearer approval.
- [x] Applier identity marker and item restoration preservation.
- [x] Missing registry recovery from BC-synchronised item marker.
- [ ] Green CI on this branch and PR review.
- [ ] Manual live BC verification with two accounts.

### Stage B — security and reliability

- [ ] Live-test every supported removal/release/API path against current BC and common extension interactions.
- [ ] Add regression tests for each confirmed bypass using mockable adapters and captured game API signatures.
- [ ] Verify owner changes before and after application, during handoff, and after registry recovery.
- [ ] Verify marker survives relog, room changes, full appearance updates and item restoration.
- [ ] Add an explicit recovery/quarantine UI for malformed or partially recoverable item markers.
- [ ] Add request rate-limits and clearer pending/outgoing request status.
- [ ] Review remote packet replay, stale snapshots and reconnect behaviour.
- [ ] Revisit storage format migration and audit-log export/retention.

### Stage C — personalisation and product finish

- [ ] Finalise Lucy visual identity, item icon and descriptive text.
- [ ] Add per-lock configuration without weakening the sole-keyholder rule.
- [ ] Improve keyholder/requester management and lock overview.
- [ ] Add user-readable tamper/recovery history and export.
- [ ] Document supported BC versions and installation/update process.
- [ ] Build a repeatable release checklist and versioned releases.

## Acceptance checklist for a working release

- [ ] Lucy Lock is visible in the correct lock menu for wearer and eligible remote requests.
- [ ] Lucy appears in Preferences > Extensions and the panel lifecycle works.
- [ ] Remote selection sends a private request only.
- [ ] Approval is required before the lock is applied.
- [ ] Approval gives exactly the requester the sole key.
- [ ] The assigned keyholder can unlock through the normal supported path.
- [ ] The wearer and current BC owner cannot unlock via normal UI, command, removal, appearance or direct packet paths.
- [ ] An accepted handoff transfers the single key only after confirmation.
- [ ] Registry-only data clearing is recovered from the remaining BC-synced marker.
- [ ] Official BC safeword release is always honoured and does not trigger restoration.
- [ ] CI, unit tests and the build pass.
- [ ] Live two-account testing is completed and recorded.

## Important safety and scope note

The official Bondage Club safeword is not a bypass to remove. It is an intentional safety function and must remain usable. Lucy Lock must not claim that a person can be prevented from overriding their own browser or from stopping the extension. Real server-authoritative enforcement would require support from Bondage Club itself or an external authority trusted by the game; it cannot be manufactured solely by adding more client-side hooks.
