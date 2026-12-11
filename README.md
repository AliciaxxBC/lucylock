# Lucy Lock

**Lucy Lock** is a modular, local-first locking mod for Bondage Club. Version **0.2.0** connects the first foundation to Bondage Club's R134-style inventory, lock, appearance, command and hidden room-message APIs.

The project is intentionally organised so that core policy stays separate from game integration. New lock features should be added under `src/features/`, pure rules under `src/core/`, and any new Bondage Club hooks inside `src/platform/`.

## Included in 0.2.0

- **Live inventory lock integration:** registers a custom pink Lucy Lock item in `ItemMisc`, applies it to an equipped item using a native `ExclusivePadlock` base lock, and persists the item snapshot and one designated keyholder.
- **Single-keyholder policy:** only the explicitly assigned keyholder may unlock. The wearer cannot unlock their own Lucy Lock. The Bondage Club owner is excluded from keyholder assignment, unlock, handoff and management; ownership checks are also re-evaluated at the time of sensitive actions.
- **Accepted handoffs:** the current keyholder sends a private room invitation; only the invited member can accept; the native lock's `LockMemberNumber` is changed with the registry; the old key remains in force until the wearer confirms and saves the transfer.
- **Permission management:** the wearer, sole keyholder and named managers can manage the permitted settings. Managers never gain an unlock key or handoff authority. The wearer can configure their own lock without receiving a key.
- **Removal/tamper guards:** hooks cover unlock UI and execution, item removal/replacement, appearance bundles, direct item/appearance packets, release helpers and lock-removal chat commands. Targeted commands against other identified room members are not indiscriminately blocked.
- **Inventory reconciliation:** compares the live item and its saved snapshot, restores a tampered/missing item after a short grace period, and uses bounded retries and cooldowns instead of an infinite restore loop.
- **Official safeword support:** Lucy's guards stand aside while Bondage Club runs its own safeword functions. Records for items actually unlocked or removed by the official safeword are retired, so the watchdog does not put those items back.
- **Room state and handoffs:** hidden room packets publish sanitised lock snapshots, invitations and responses. Expired remote snapshots and stale/replayed lock revisions are rejected.
- **Persistence and audit:** Bondage Club `ExtensionSettings` plus a local-storage mirror, versioned/sanitised state, backup copy, SHA-256 integrity monitoring and a hash-linked event log.
- **Pink interface:** Shadow DOM panel with Home, Locks, Key, Access and Log pages, original temporary logo, draggable/minimisable layout and status notices.

## Current limitations

This version has passed local TypeScript and mocked API tests, but it has **not yet been manually exercised inside a live Bondage Club browser session**. It must still be tested in-game for asset registration, actual lock/unlock behaviour, appearance-update ordering, safeword behaviour and two-client handoffs before it should be treated as release-ready. The integration checks the R134 API surface used by the current Divine Padlock implementation; future Bondage Club changes may require adapter updates.

The project remains client-side. A player who controls their browser can stop or modify the userscript, change memory/local storage, or manipulate client-side network calls. Redundant state, hooks, reconciliation and audit history raise the effort and visibility of casual tampering, but cannot provide server-authoritative enforcement.

## Development structure

```text
assets/
  lucy-lock.svg
src/
  core/                         # Permission rules, registry, snapshots and audit
  features/                     # Feature registration and padlock service
  platform/                     # Bondage Club adapter, asset, hooks and messaging
  runtime/                      # Service lifecycle and tamper watchdog
  storage/                      # ExtensionSettings, mirror, backup and sanitisation
  ui/                           # Pink Shadow-DOM interface
  index.ts                      # Application startup
scripts/
  build.mjs                     # Browser bundle build
 tests/                         # Pure rules and mocked integration tests
 lucy-lock.user.js              # Tampermonkey loader
```

## Development checks

Node.js 22 or newer is recommended.

```bash
npm install
npm run check
```

`npm run check` runs TypeScript validation, the automated test suite and the browser IIFE bundle build. The generated userscript payload is `dist/bundle.js`.

## Installation

The development userscript is `lucy-lock.user.js`. Install it in Violentmonkey or Tampermonkey from the raw file on the `foundation/0.1.0` branch:

`https://raw.githubusercontent.com/AliciaxxBC/lucylock/foundation/0.1.0/lucy-lock.user.js`

The loader fetches `dist/bundle.js` from that same branch. GitHub Actions publishes the browser bundle only after dependency installation, TypeScript validation, the automated tests and the browser build all succeed. The loader requests the current bundle when a matching Bondage Club page opens, so a successful development build is picked up without reinstalling the userscript.

This is a development loader, not a production release. The mod has not yet been manually verified in a live Bondage Club session; do not treat a successful automated build as proof of in-game correctness. The production loader should be switched to `main` only after review, live testing and a successful production deployment.

## Reference and attribution

The architecture was reviewed against [Divine Padlock](https://github.com/Stro0dle/divine-padlock), particularly its separation of pure permission rules, feature registration, state sanitisation, appearance reconciliation, bounded anti-cheat restoration and explicit single-key consent flow. Divine Padlock is GPL-3.0-or-later. Lucy Lock is a fresh implementation of high-level design ideas; no Divine Padlock source files or implementation code were copied. See `NOTICE.md`.
