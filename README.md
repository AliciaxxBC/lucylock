# Lucy Lock

Lucy Lock is a Bondage Club client-side padlock mod based on the Divine Padlock codebase, with Lucy branding and a pink interface.

## Installation

**Tampermonkey / Violentmonkey:** install or update [Lucy Lock](https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js).

The userscript loads the compiled runtime from this repository and updates when a new main-branch build is published.

## Use

- Choose **Lucy Lock** from Bondage Club's normal padlock picker.
- It can be applied to another character or to yourself.
- A self-placed lock has the same five-minute setup period as Divine Padlock; after that, the wearer is no longer a keyholder by default.
- Inspecting a lock opens the full-screen Lucy Lock editor, based on the Divine Padlock editor.
- Settings are available under **Preferences → Extensions → Lucy Lock**.

This baseline intentionally follows Divine Padlock's current feature and permission model closely. That includes its padlock enable/disable and minimum relationship role settings. The priority for this revision is to establish the same working application, self-bondage, editor, and unlock lifecycle before reintroducing Lucy-specific changes.

## Development

Node.js 22+ and pnpm are required.

```sh
pnpm install --frozen-lockfile
pnpm check
```

The check runs TypeScript validation, automated tests, a production bundle build, and a startup smoke test. These checks do not replace testing the actual inventory menus and lock lifecycle in Bondage Club with two accounts.

## Attribution and licence

Lucy Lock is a modified derivative work of [Divine Padlock](https://github.com/Stro0dle/divine-padlock). It is distributed under GPL-3.0-or-later. See [LICENSE](LICENSE) and [NOTICE](NOTICE) for required licensing and attribution information.
