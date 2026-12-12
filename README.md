# Lucy Lock

Lucy Lock is a Bondage Club client-side padlock mod built from the Divine Padlock GPL-3.0-or-later codebase and adapted with a pink theme and Lucy-specific defaults.

## Native padlock use

Lucy Lock registers as an ordinary padlock asset in Bondage Club's native ItemMisc padlock picker. Apply it through the game's normal lock menu to another character or to yourself. The native `InventoryLock` path applies Bondage Club's native Exclusive Padlock as the underlying lock; Lucy records the original applier and its own per-lock settings.

Bondage Club's item-permission settings determine who may apply the Lucy Lock asset. Lucy does not replace the game's `InventoryIsPermissionBlocked` or `InventoryTogglePermission` behavior and does not add a separate global "padlocks enabled" or "minimum role to apply" gate.

The per-lock editor uses relationship roles (Public, Friend, Whitelist, Family, Lover, Owner) to determine who holds the key. It also provides Divine's sole-key consent flow, member-number keyholders, lock profiles, and the remaining padlock settings.

## Interface

The Preferences > Extensions entry opens a full-screen, responsive workspace using Divine Padlock's screen system and editor, recoloured with Lucy's pink palette. The same lock icon is used for the Extensions entry, inventory preview, inspect screen, and padlock display hooks.

## Safety and limitations

Lucy Lock is client-side software, not a server-authoritative game feature. It can enforce normal UI/API behavior while the wearer's mod is running, but it cannot prevent a user from disabling or modifying their own browser scripts or client. Bondage Club's official safeword remains an intentional safety boundary.

## Install

Install or update the Violentmonkey/Tampermonkey userscript:

`https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js`

The loader fetches the latest CI-built runtime bundle from the repository's `main` branch through jsDelivr. Existing userscript installations should update automatically.

## Development

Node.js 22+ and pnpm are required.

```sh
pnpm install --frozen-lockfile
pnpm check
```

The check runs TypeScript validation, the automated suite, a production bundle build, and a startup smoke test. These automated checks do not replace testing the actual inventory menus and lock lifecycle in Bondage Club with two accounts.

## Attribution and licence

Lucy Lock is a modified derivative work of [Divine Padlock](https://github.com/Stro0dle/divine-padlock), itself based on GPL-3.0-or-later work. The project is distributed under GPL-3.0-or-later. See [LICENSE](LICENSE) and [NOTICE](NOTICE) for required licensing and attribution information.
