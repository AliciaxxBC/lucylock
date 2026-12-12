# Lucy Lock

**Lucy Lock** is a modular, client-side locking mod for Bondage Club. The current development version is **0.2.9**. It integrates with Bondage Club's R134-style inventory, lock, appearance, command, preference-extension and hidden room-message APIs.

The architecture separates policy from game integration: pure permission and registry rules live under `src/core/`, feature services under `src/features/`, Bondage Club hooks and adapters under `src/platform/`, and the Shadow DOM interface under `src/ui/`.

## Included in 0.2.9

- **Native padlock asset:** registers Lucy Lock as an `IsLock` asset in `ItemMisc`, adds it to the player's `ItemMisc` inventory so it appears in the native padlock picker, and applies Bondage Club's native `ExclusivePadlock` base lock. The checked-in `assets/lucy-lock.svg` is bundled as a data URL for native lock previews and the Extensions icon. Selecting Lucy Lock from your own item's native lock menu opens the full-screen Lucy Lock workspace with that item preselected, so you can enter its sole keyholder before applying. The picker listener remains active even while the workspace is closed.
- **Pre-login mod registration:** registers through the Bondage Club Mod SDK during userscript boot, before waiting for player data. The SDK exposes this metadata through `window.bcModSdk.getModsInfo()`; the SDK itself does not create an Installed Mods screen. Successful startup is silent: no success popup or floating badge is shown. Runtime failures remain available through the console and the `window.LucyLockStatus` diagnostic object.
- **Verified asset startup:** creates the native padlock before checking the remaining integration APIs, verifies it can be retrieved from `AssetGet`, refreshes its display name after text rebuilds and supplies a custom preview icon/tooltip.
- **Sole-keyholder policy:** the assigned keyholder is the only ordinary unlocker. The wearer and current Bondage Club owner do not receive an unlock exception. Current ownership is rechecked at sensitive actions rather than trusting only the owner recorded when the lock was created.
- **Two application paths:** the wearer can apply Lucy Lock to their own worn item and assign a keyholder, or another room member can request that Lucy Lock be applied. Remote requests are private and do not alter another character's appearance locally.
- **Explicit wearer approval:** accepting a request applies the lock on the wearer's own client and assigns the requester the sole key. Requests expire and can be declined; no lock is applied before approval.
- **Applier identity:** the original applier is kept separately from the native lock keyholder and preserved through BC item-property compression/decompression.
- **Key handoffs:** the current sole keyholder can invite another eligible member; the new holder must accept and the wearer's client commits the handoff. The current key remains active until the transfer is accepted.
- **Native Extensions workspace:** Lucy Lock opens a full-screen sidebar workspace from Preferences > Extensions. Its Back button closes the screen and returns to Bondage Club's Extensions list using `PreferenceSubscreenExtensionsClear`, following Divine Padlock's screen lifecycle.
- **Removal/tamper guards:** hooks cover unlock UI and execution, item removal/replacement, appearance bundles, direct item/appearance packets, release helpers and lock-removal chat commands.
- **Registry-loss recovery:** at startup Lucy checks for the BC-synchronised `LucyLock` item marker. If the registry entry is missing but the item marker and native lock remain, it rebuilds a record and item snapshot. Enforcement hooks also recognise marked Lucy items if a registry entry cannot be reconstructed.
- **Bounded inventory reconciliation:** saved item snapshots can be restored after persistent mismatches, with a grace period, repair limit and cooldown rather than an infinite repair loop.
- **Official safeword support:** Lucy's guards stand aside while Bondage Club runs its own safeword functions. Items actually released by the official safeword are retired from Lucy's registry and are not put back by the watchdog.
- **Storage and audit:** Bondage Club `ExtensionSettings` plus a browser local-storage mirror/backup, versioned state, integrity monitoring and a hash-linked event log.
- **Full-screen interface:** responsive Shadow DOM sidebar workspace with Overview, Locks, Keys & handoffs, Access and Audit log pages.

## Security model and limitations

Lucy Lock is a **client-side mod, not a server-authoritative security feature**. It can enforce its rules against normal game UI/API actions while the wearer's Lucy Lock script is running. It cannot stop the wearer from disabling or modifying their own userscript, changing JavaScript state, replacing game code, or altering data that the game client controls.

The BC-synchronised item marker provides a second recovery signal: deleting Lucy's ExtensionSettings/localStorage registry alone should not automatically erase the lock's identity if the marked item remains in the character's appearance. On startup, Lucy attempts to reconstruct the missing record from that marker. If someone also removes or falsifies the item marker, alters the native item properties, or prevents Lucy from running, client-only enforcement can still be defeated. This raises the effort required for casual tampering; it does not make the lock unbreakable.

The official Bondage Club safeword remains an intentional safety boundary and is never blocked. A release must never be presented as impossible in every circumstance.

## Live-game verification still required

Automated tests and a successful build do not prove that the game behaves exactly as expected. Before release, test the following with two separate BC accounts in a live R134 browser session:

1. Lucy Lock appears in Preferences > Extensions and its settings panel opens/closes correctly.
2. The Lucy Lock item appears in the padlock menu on the wearer's item and on an eligible room member's item while the requester can interact.
3. Selecting Lucy Lock on another member sends a private request only; it does not directly edit the target's appearance.
4. The wearer can approve or decline; approval applies the item on the wearer's client and assigns the requester the single key.
5. The keyholder can unlock; the wearer and current BC owner cannot use normal unlock/removal paths.
6. Handoffs, expired requests, disconnects, stale room packets, appearance updates and item repair behave correctly.
7. Clearing only one storage location, and then both Lucy registry locations while leaving the BC item marker intact, triggers marker recovery on reload.
8. The official BC safeword still releases the lock and Lucy records the release without restoring it.

The repository's automated checks use mocked Bondage Club APIs. The application flow and marker-recovery path have not yet been manually exercised in a live game session.

## Development

Node.js 22 or newer is recommended.

```bash
npm install
npm run check
```

`npm run check` runs TypeScript validation, the automated Node test suite and the browser bundle build. The generated payload is `dist/bundle.js`.

## Installation

Install the main-branch loader (currently 0.3.0) in Violentmonkey or Tampermonkey:

`https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js`

The loader fetches `dist/bundle.js` from the main branch through jsDelivr, which serves it as JavaScript rather than using GitHub's raw text endpoint. It retries download failures and displays a visible error notice if the runtime cannot be fetched. The `Lucy Lock checks` workflow typechecks, tests and builds the bundle, then commits the tested build to `main`; subsequent tested updates are delivered without reinstalling the userscript. The bundle is served directly from GitHub, so GitHub Pages does not need to be enabled.

## Reference and attribution

The architecture was reviewed against [Divine Padlock](https://github.com/Stro0dle/divine-padlock), particularly its separation of pure permission rules, feature registration, state sanitisation, appearance reconciliation, bounded anti-cheat restoration and native Extensions-page registration. Divine Padlock is GPL-3.0-or-later. Lucy Lock is a fresh implementation of high-level design ideas; no Divine Padlock source files or implementation code were copied. See `NOTICE.md`.
