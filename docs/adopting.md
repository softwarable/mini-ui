# Adopting mini-ui in a project

For whoever brings mini-ui into a project, a person or an agent: how to install it, set it up, and move an existing
UI onto it. To an agent, the instruction can be just: "Adopt mini-ui: follow `node_modules/mini-ui/docs/adopting.md`."

mini-ui is a UI kit for [mini](https://github.com/softwarable/mini_ts): design tokens (`--mini-*` CSS variables), a CSS
kit (`.mini-btn`, `.mini-card`, `dialog.mini-dialog`…) and components (`<mini-toast>`, `<mini-dialog>`, `<mini-menu>`,
`<mini-drawer>`, date, colour and icon pickers, text and markdown or HTML editors). Light and dark, touch sizes and
reduced motion are built in. The [README](../README.md) documents every class, token and component, and it is the
source of truth.

## 1. Install (pinned by tag, like mini)

```json
"dependencies": {
  "mini": "github:softwarable/mini_ts#v0.6.0",
  "mini-ui": "github:softwarable/mini-ui#v0.5.0"
}
```

mini-ui needs mini v0.5.0 or later; v0.6.0 adds `config.confirm`, for `data-confirm` in `<mini-dialog>` (see the
README). If the project pins an older mini, move it first, in its own commit, and run the tests (v0.4 to v0.6 only adds
features). The CSS alone (the tokens and the kit) works without mini; the
components need it.

## 2. Configure

Both packages are TypeScript source, read through the `source` export condition.

- Vite: `resolve: { conditions: ['source', ...defaultClientConditions] }` and
  `optimizeDeps: { exclude: ['mini', 'mini-ui'] }`. The second keeps Vite from serving a stale pre-bundled copy after
  an upgrade, which silently breaks the components' styles.
- tsconfig: `"moduleResolution": "Bundler"`, `"customConditions": ["source"]`.
- Vitest: the same `resolve.conditions`, plus `server.deps.inline: ['mini', 'mini-ui']`.

## 3. Set up the page

```ts
import 'mini-ui/tokens.css'
import 'mini-ui/base.css' // skip it if the project has its own reset and body styles
import 'mini-ui/kit.css'
import { confirmDialog, toast } from 'mini-ui' // the main import: toast, dialog, menu, drawer
```

Put `<mini-toast></mini-toast>` and `<mini-dialog></mini-dialog>` in the page once. Everything else has its own import
(`mini-ui/date-picker`, `/swatches`, `/icon-picker`, `/icons`, `/textedit`, `/add-row`, `/md-editor`, `/html-editor`,
`/kit`, `/theme`, `/palette`, `/markdown`), so a page carries only what it uses.

## 4. Rules

- **Theme with tokens, not new CSS.** Set `--mini-*` tokens on `:root` in the project's theme file (its accent, fonts,
  colours; each colour is `light-dark(light, dark)`). Restyle one area with the kit's own tokens on a container
  (`--mini-btn-radius`, `--mini-card-bg`…); they reach into components too.
- **All of mini-ui's CSS is in `@layer mini`,** so the project's own CSS always wins. Don't write broad element resets
  (`button { … }`) that would flatten the kit; put a reset in a layer declared first: `@layer reset, mini;`.
- **Names:** classes that work on their own have the `mini-` prefix (`.mini-btn`); modifiers don't
  (`.mini-btn.primary.sm`). Elements are `<mini-…>`.
- **mini's `data-confirm`:** route it to `<mini-dialog>` with `config.confirm` (the README shows the setup) rather
  than a confirm of the project's own.
- **Use what exists before building a lookalike.** Replace the project's own toasts, confirm dialogs, menus, drawers,
  pickers, buttons, fields and cards with mini-ui's. If something is missing or wrong in mini-ui, don't copy, vendor
  or patch it in the project: describe the gap (what's needed, and why) for the mini-ui repo.
- **The project's own components** with a shadow root list the kit in their styles, ``static styles = [kit, css`…`]``,
  or ``[controls, css`…`]`` for buttons and fields only (`import { controls, kit } from 'mini-ui/kit'`).
- **Icons:** the everyday control icons (× + − ✓, the chevrons, search, settings, trash, pencil, ⋯, menu, copy,
  download, upload, external link) come from `mini-ui/icons` under their Lucide names; draw them with `icon()`
  (`import { X, icon } from 'mini-ui/icons'`). mini-ui doesn't have every icon: add `lucide` to the project for any
  other (only what's imported is bundled; `icon()` draws them too). Icons people pick by name, for
  `<mini-icon-picker>` or saved in data, are the project's own: name them with `iconSet()`.
- **Motion and stacking:** use `--mini-duration*`, `--mini-ease*` and `--mini-z-*` for anything the project animates
  or layers, so reduced motion and the stacking order hold.
- **Browsers:** evergreen, 2024 and later (`light-dark()`, popover, container queries).

## 5. Moving an existing UI onto it

1. Plan first: list the project's UI pieces and their mini-ui equivalents, and anything without one. Agree the plan
   before changing code.
2. Go area by area (the setup and the tokens first, then one kind of component at a time), each in its own commit or
   pull request. Behaviour stays the same; the look changes on purpose.
3. Delete the project's old CSS and components as each is replaced; don't keep both.
4. After each step: build, run the tests, and look at the pages in light and dark, and at phone size (controls grow to
   44px on a touch screen).
