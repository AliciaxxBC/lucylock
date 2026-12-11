# Lucy Lock

**Lucy Lock** is a modular, local-first locking framework for Bondage Club. This repository is the first development shell: the permission model, single-key registry, explicit handoff flow, audit chain, storage layer, runtime service manager, bounded tamper watchdog, pink GUI and test suite are in place.

> **Current stage: foundation only.** This first version does not yet create a real Bondage Club inventory lock, register game hooks, send handoff packets to another player, or block the game's removal functions. The GUI explicitly labels these limitations. Those integrations should be added behind the adapter after each Bondage Club API path is verified and tested.

## Design principles

- **One explicit keyholder.** Each lock record has exactly one `soleKeyholder` member number. No relationship role, applier identity, owner status, or manager entry grants an unlock key.
- **No owner bypass.** The Bondage Club owner is explicitly denied unlock and handoff. The owner cannot be assigned as the sole keyholder. This intentionally differs from Divine Padlock's documented owner safety exception.
- **Accepted handoffs.** The current keyholder offers a transfer; only the invited member can accept it; the current holder remains in control until acceptance. Invitations expire and can be cancelled by their sender.
- **Separate management from unlocking.** Explicit managers can receive configuration/recovery permissions, but cannot unlock or transfer the sole key.
- **Fail closed.** Invalid member numbers, malformed records and unknown permission contexts are rejected.
- **Bounded tamper response.** The watchdog uses a short repair window and cooldown rather than endlessly restoring state. It can stop attempting repairs when the configured threshold is reached.
- **Auditable changes.** Audit entries are linked with SHA-256 hashes and checked as a chain. This is tamper-evident, not tamper-proof: code running in the same browser can be changed and a local hash chain can be recomputed by a determined user.
- **Modular boundaries.** Core rules do not import Bondage Club globals. Game integration is isolated in `platform/` and feature modules are registered separately.

## Folder structure

```text
assets/
  lucy-lock.svg                 # Temporary original pink logo
src/
  core/
    auditLog.ts                 # Hash-chained event history
    integrity.ts                # Stable serialization and SHA-256 seals
    lockRegistry.ts             # Lock records and single-key handoffs
    permissions.ts              # Central fail-closed permission policy
    types.ts                    # Shared domain types
  features/
    FeatureRegistry.ts          # Add-on feature registration
    padlock/index.ts            # Padlock application service
  platform/
    BondageClubAdapter.ts       # Narrow boundary around BC globals
  runtime/
    RuntimeManager.ts           # Service lifecycle and failure isolation
    TamperMonitor.ts            # Bounded integrity watchdog
  storage/
    GameStorage.ts              # BC ExtensionSettings + local-storage mirror
    StorageManager.ts           # Versioned, sanitised persistence + backup
  ui/
    panel.ts                    # Shadow-DOM interface
    styles.ts                   # Pink theme
  tsconfig.build.json           # Browser ES-module build configuration
  index.ts                      # Application bootstrap
 tests/                         # Permission, handoff, integrity, storage, watchdog tests
 scripts/build.mjs              # Browser bundle build
 lucy-lock.user.js              # Tampermonkey loader
```

## Development

Node.js 22 or newer is recommended.

```bash
npm install
npm run check
```

`npm run check` performs TypeScript validation, automated tests and a browser bundle build. The bundle is written to `dist/` (an ES-module entry point at `dist/index.js` plus its local modules).

## Next implementation milestones

1. **Bondage Club integration:** verify current BC R134 APIs and connect a custom lock asset, inventory registration, extension-settings persistence and synchronisation.
2. **Protection hooks:** add tested guards for unlock, item removal, replacement, appearance bundles, direct packets and relevant third-party cheat APIs. Keep every hook in the adapter/integration layer, not the permission engine.
3. **Reconciliation:** compare live inventory, lock registry and saved item snapshots; use grace periods, self-sync suppression and bounded restore cooldowns.
4. **Network handoffs:** send a signed/nonce-bound invitation through a verified BC hidden-message channel and require acceptance from the intended member. The local model currently implements the state transition only.
5. **Lock options:** timers, combination unlock, strict mode, penalties, per-slot settings, profiles, room indicators and keyholder notifications.
6. **Compatibility and release:** test against the current BC version and supported mod versions before enabling automatic update delivery.

## Security boundary

A userscript runs in the player's browser. A player who controls that browser can stop the script, edit JavaScript, alter memory or local storage, and manipulate client-side network calls. Redundant storage, fingerprints, audit chains, hook coverage and watchdogs can make casual tampering harder to hide, but they cannot provide server-authoritative enforcement. Lucy Lock must never claim to be unbreakable while it remains client-only.

## Reference and attribution

The architecture was reviewed against [Divine Padlock](https://github.com/Stro0dle/divine-padlock), particularly its separation of pure permission rules, feature registration, persistent state sanitisation, appearance reconciliation, bounded anti-cheat restoration and explicit single-key consent flow. Divine Padlock is GPL-3.0-or-later. This Lucy Lock foundation is a fresh implementation of high-level design ideas; no Divine Padlock source files or implementation code were copied into this repository. See `NOTICE.md`.
