# Lucy Lock

Lucy Lock is an independent Bondage Club padlock addon based on the GPL-3.0-or-later Divine Padlock project. It has its own blue visual identity, lock asset, storage namespace, message protocol, interface namespace and commands.

## Installation

**Violentmonkey / Tampermonkey:** [Install Lucy Lock](https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js).

The userscript is a small loader. It downloads the current runtime from [Lucy Lock GitHub Pages](https://aliciaxxbc.github.io/lucylock/), which uses a content-hashed runtime URL and cache-busting retry query. Releasing a new runtime does not require reinstalling the userscript. The userscript also supplies its own `@updateURL` and `@downloadURL`.

## Commands

- `/lucydlock <member number or name>` — put Lucy Locks on every free lockable item on an eligible wearer.
- `/lucyrdress <member number>` — open the permitted remote wardrobe.
- `/lucystrict <member number> on | off | lock | unlock | permanent | unpermanent` — request a strict-mode action.
- `/help lucydlock` — list Lucy Lock commands.

Lucy Lock no longer registers Divine Padlock's `/dlock`, `/rdress` or `/strict` commands.

## Features

Lucy Lock includes the self-restoring padlock, combinations, timers, role/member keyholders, self-bondage setup period, strict mode, cheat protection, keyholder alerts and remote wardrobe. It also includes the upstream 1.27/1.28 features: BCX blocking, consent-aware anti-garble/anti-deafen/BCX controls, blocks that their wearer cannot lift when imposed by another player, receipt-backed removal verification, strict-mode monitoring, automatic keyholder relocking, profile rename/duplicate and eligible lock swapping.

**Opt-in is required before another player can apply a Lucy Lock.** The wearer's enable setting and minimum relationship-role checks remain enforced on the wearer's client. Bondage Club's safeword function is not replaced: strict mode lets the game handle the safeword first, then restores the saved appearance according to the existing strict-mode behavior.

Settings are under **Preferences → Extensions → Lucy Lock**.

## Data separation

Lucy Lock keeps its existing identifiers: `LUCY_LOCK`, `LucyLock` and `LucyLockStrict`. Its settings, lock asset and `Character.LucyLock` snapshot are independent of Divine Padlock. Lucy Lock does not read or overwrite Divine Padlock's storage.

## Development

Node.js 22+ and pnpm are required.

```sh
pnpm install --frozen-lockfile
pnpm check
```

The check runs typechecking, tests, a production build and a runtime smoke test. GitHub Actions also builds Divine Padlock and verifies that both mods register in the same simulated page context. Actual inventory, relationship, BCX and safeword behavior still requires in-game testing.

GitHub Pages is built and deployed by `.github/workflows/pages.yml` after a successful main-branch build. Enable **Settings → Pages → Build and deployment → Source → GitHub Actions** in this repository.

## Attribution and licence

Lucy Lock is a modified derivative work of [Divine Padlock](https://github.com/Stro0dle/divine-padlock), itself derived from the GPL-3.0 Bondage Club mod Devious Obligate Great Stuff. Lucy Lock's changes are dated **16 December 2026**. Original copyright notices and credits are retained.

Lucy Lock is released under **GPL-3.0-or-later**. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
