# mini-ui

A UI kit for [mini](https://github.com/softwarable/mini_ts): design tokens, a small CSS kit, and the components a
larger app needs (toast, dialog, menu, drawer, date and colour and icon pickers, a rich text editor). Everything is
themed by CSS variables (`--mini-*`): set them to change how it looks. Light and dark are built in, and so are touch
sizes.

mini is the only dependency. The components are mini components, drawn in shadow roots on the tokens, so a page's own
CSS can't change them by accident; the kit's classes work in a page or inside a component.

Every class and component, live: `pnpm dev` (the demo page, `demo/`).

Bringing mini-ui into a project (a person or an agent): [docs/adopting.md](docs/adopting.md).

## What's in it

| Part                               | What                                                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `mini-ui/tokens.css`               | The tokens (`--mini-*`): colours, the palette, fonts, spacing, type, radii, shadows, sizes              |
| `mini-ui/base.css`                 | The page itself: reset, background, text                                                                |
| `mini-ui/kit.css`, `mini-ui/kit`   | Layout, spacing utilities and controls (`.mini-btn`, `.mini-card`…), as a stylesheet or as text         |
| `mini-ui` (the main import)        | `<mini-toast>`, `<mini-dialog>`, `<mini-menu>`, `<mini-drawer>`; `isTyping()`; the title parser's types |
| `mini-ui/date-picker`, `/swatches` | `<mini-date-picker>`, `<mini-swatches>`                                                                 |
| `mini-ui/icons`, `/icon-picker`    | The everyday control icons, `icon()`, `iconSet()` for an app's own; `<mini-icon-picker>`                |
| `mini-ui/textedit`                 | Plain text edited in place: a name, a title, a row's text                                               |
| `mini-ui/md-editor`                | Markdown in two modes: preview and edit                                                                 |
| `mini-ui/html-editor`              | An HTML document, edited as formatted text                                                              |
| `mini-ui/add-row`                  | A row to add things by typing                                                                           |
| `mini-ui/check`                    | `check3()`: a three-state checkbox (to do, doing, done)                                                 |
| `mini-ui/theme`                    | `applyTheme()` (system, light or dark), custom colours, `followPageTheme()`                             |
| `mini-ui/palette`                  | The palette: 18 hues × 5 tones (`--mini-blue-3`…), keys, custom colours                                 |
| `mini-ui/markdown`                 | The markdown that notes are stored in: `renderMarkdown()`, `parseMarkdown()`, `toggleTask()`            |

## Installing

mini-ui is pinned by tag, like mini, and needs mini v0.5.0 or later beside it:

```json
"dependencies": {
  "mini": "github:softwarable/mini_ts#v0.6.0",
  "mini-ui": "github:softwarable/mini-ui#v0.5.0"
}
```

Both are TypeScript source (their `source` export). A bundler reads it with that condition: in Vite,
`resolve: { conditions: ['source', ...defaultClientConditions] }`; in TypeScript, `"customConditions": ["source"]`.
`pnpm build` writes `dist/` (JavaScript and `.d.ts` files, the `import` and `types` exports) for what can't read the
source; like mini's, it isn't in git, so a project that installs from GitHub uses the source.

## Using it

The page loads the tokens and the base, once:

```ts
import 'mini-ui/tokens.css'
import 'mini-ui/base.css'
```

Each import defines its elements, so a page carries only what it uses: the main import is the toast, dialog, menu
and drawer; the pickers, icons, text edit, add row and the md and HTML editors have their own (see What's in it). Put the toast and the
dialog in the page once:

```html
<mini-toast></mini-toast>
<mini-dialog></mini-dialog>
```

```ts
import { confirmDialog, toast } from 'mini-ui'

toast('Exported 12 items') // shown for 2.6 s; a newer message replaces it
if (
  await confirmDialog({
    title: 'Delete this list?',
    body: "This can't be undone.",
    confirmLabel: 'Delete',
    danger: true,
  })
) {
  // …
}
```

**Your own components with a shadow root** (mini's default) list the kit in their styles, then only what's their own.
`kit` is the whole kit; `controls` only its buttons, fields and focus ring (what mini-ui's own components use):

```ts
import { controls, kit } from 'mini-ui/kit'

class MyCard extends Component {
  static styles = [kit, css`.total { font-weight: 600 }`]
}
class MyForm extends Component {
  static styles = [controls, css`form { display: grid; gap: 8px }`]
}
```

Each distinct piece of CSS in those lists is one stylesheet, parsed once and shared by every component that lists it
(mini v0.5.0 and later), so twenty components with the kit cost what one does.

**In light DOM** (a page, or `static shadow = false`) load the kit as a page stylesheet instead; the same classes
apply:

```ts
import 'mini-ui/kit.css'
```

A `.mini-split` or `.mini-split-end` needs a size container around it (`container-type: inline-size`): a component's
`:host`, or the element that holds it in light DOM.

## Names

Everything public starts with `mini-`, so mini-ui can share a page with a project's own CSS:

- elements: `<mini-toast>`, `<mini-menu>`…; variables: `--mini-*`;
- classes that work on their own: `.mini-btn`, `.mini-card-head`, `.mini-gap-2`, `label.mini-label`;
- modifiers and parts, only together with or inside one of those, stay short: `.mini-btn.primary`, `.mini-btn.sm`,
  `.mini-badge.ok`, `.mini-menu .item`, `.mini-split > .split-side`.

```html
<button class="mini-btn primary sm">Save</button>
```

## The kit's classes

The full list, with what each is for, is at the top of `css/kit.css`. In short:

- **Spacing** (Bootstrap's scale: 0 · 1 = 4px · 2 = 8px · 3 = 16px · 4 = 24px · 5 = 48px): margin `mini-m-0`,
  `mini-mt-`, `-mb-`, `-my-` 0…5, `mini-ms-`, `-me-` 0…3 and `auto`, `mini-mx-auto`; padding `mini-p-`, `-px-`, `-py-`
  0…4; `mini-gap-0…5`.
- **Layout**: `.mini-page`, `.mini-page-head`, `.mini-vstack`, `.mini-hstack`, `.mini-spacer`, `.mini-cols`
  (`--mini-col-min`), `.mini-cols-2`, `.mini-cols-3`, `.mini-split` (`.split-side`, `.split-main`, `.split-back`,
  `data-view`), `.mini-split-end`.
- **Surfaces**: `.mini-card` (`.flush`, `.mini-card-head`, `.mini-card-body`), `.mini-list`.
- **Controls** (`css/controls.css`, the slice components take): `.mini-btn` (`.primary`, `.ghost`, `.danger`,
  `.danger.armed`, `.primary.danger` (solid: a destructive confirm), `.sm`, `[aria-pressed]`),
  `.mini-tool`, `.mini-linkbtn`, `.mini-hit`, `.mini-field` (`.sm`), `label.mini-label` (its words on a line, a note such as
  "(optional)" in a span too, the field under them; a `.mini-hint` or `.mini-err` after the field under that),
  `fieldset.mini-group > legend.mini-label`, `input.mini-switch`, `.mini-check3` (`.pie`), `.mini-seg`,
  `.mini-btn-group`, `.mini-input-group` (`.mini-input-group-text`, `.clear-field`), `.mini-stats > .mini-stat`
  (`.mini-stat-label`, `.mini-stat-value`, `.ok`, `.bad`), `.mini-meter > span` (`.soft`, `.bad`), `.mini-badge`
  (`.ok`, `.warn`, `.bad`, `.accent`), `.mini-menu` (`.item`, `hr`), `.mini-swatches` (`.none`, `.custom`, `.on`).
  Native selects get an inset arrow.
- **Messages**: `.mini-empty`, `.mini-hint`, `.mini-err`; a field whose value won't do: `.mini-field[aria-invalid="true"]`
  (the app's check) or `:user-invalid` (the browser's, once someone has been in it).
- **Overlays** (`css/overlays.css`): `dialog.mini-dialog` (the browser's own `<dialog>`, opened with `showModal()`:
  `.mini-dialog-head`, `-body`, `-foot`; `.sm`, `.lg`; a `<form method="dialog">` closes it; `--mini-dialog-width`,
  `-radius`, `-pad`), `.mini-popover[popover]` (a panel of the page's own content at its button; `--mini-popover-width`,
  `-pad`), `.mini-tip[data-tip]` (a tooltip on hover and keyboard focus; `data-tip-pos="bottom"`; CSS only, so an
  ancestor's `overflow: hidden` cuts it, and it doesn't replace an icon button's `aria-label`).
- **Navigation** (`css/navigation.css`): `.mini-tabs[role=tablist] > [role=tab][aria-selected]` (the app shows the
  panel and keeps `tabindex="-1"` on the other tabs; `tabKeys()` does the arrow keys), or `nav.mini-tabs > a` for
  tabs that are links to pages of their own (the page on show `aria-current="page"`; no tab roles), `details.mini-details` (a
  section that opens and closes; the same `name` on several: an accordion), `ol.mini-pagination` (links or buttons;
  the page on show `aria-current="page"`, ‹ on the first `aria-disabled="true"`, a gap `<span>…</span>`;
  `pageRange()` picks the numbers; `--mini-pagination-size`), `ol.mini-breadcrumb` (in a
  `<nav aria-label="Breadcrumb">`; the last item `aria-current="page"`).
- **Data** (`css/data.css`): `table.mini-table` (`.striped`, `.compact`, `td.num`; wide ones in `.mini-table-wrap`;
  `--mini-table-pad`), `.mini-avatar` (a picture or initials; `.sm`, `.lg`; `--mini-avatar-size`), `kbd.mini-kbd`.
- **Feedback** (`css/feedback.css`): `.mini-alert` (neutral, or `.accent`, `.ok`, `.warn`, `.danger`; an icon and a
  `.mini-alert-title` in the tone's colour), `progress.mini-progress` (without a value it runs; `--mini-progress-h`),
  `.mini-spinner` (`.sm`, `.lg`; `--mini-spinner-size`), `.mini-skeleton` (`.text`, `.circle`; `aria-hidden` on it,
  `aria-busy` on what it stands in for). What moves stands still with reduced motion.
- **Prose**: `.mini-prose`: formatted text as a Markdown renderer writes it (`.md-image`, `.held`).
- **Text and the rest**: `.mini-lead`, `.mini-text-xs`, `-sm`, `-lg`, `.mini-text-muted`, `.mini-fw-normal`,
  `-semibold`, `.mini-text-center`, `-end`, `.mini-truncate`, `.mini-nowrap`, `.mini-visually-hidden` (text only a
  screen reader reads) and `.mini-visually-hidden-focusable` (until it takes the focus: a "Skip to content" link), `.mini-d-none`, `-block`, `-flex`,
  `-grid`, `.mini-flex-1`, `.mini-flex-wrap`, `.mini-align-items-center`, `.mini-justify-content-between`, `-end`,
  `.mini-w-100`, `.mini-min-w-0`, `.mini-icon` (16px; `.mini-icon-lg` 20px).

Helpers in `mini-ui/kit`: `placeMenu()` and `placePopover()` (a popover at its button, inside the screen),
`clearDateField()` (the `.clear-field` button of a date or time field), `tabKeys()` (← → Home End in a row of tabs:
the tab it moves to takes the focus and is clicked, so the app's click handler selects it), `pageRange(page, total,
around = 1)` (the pages a pagination shows: `pageRange(5, 20)` is `[1, null, 4, 5, 6, null, 20]`, null a gap, as
many items whichever page is on show).

## Palette

18 hues (red, orange, amber, yellow, green, teal, blue, indigo, purple, pink, brown, gray, then six more: lime, cyan,
sky, fuchsia, rose, olive), each in 5 tones from 1 (subtle) to 5 (strong): `--mini-{hue}-{tone}`, such as
`--mini-blue-3`. Each has a light and a dark colour, worked out in OKLCH (lightness as the eye sees it). Tone 4 is the
colour itself (lines, fills, badges), at each hue's own lightness: the deep hues (red, blue, indigo, purple, pink,
brown, gray, fuchsia, rose) sit low with white text on them, the bright ones (orange, amber, yellow, green, teal) high
with dark text, because a screen only shows them vivid when they're light (as dark as blue, amber and yellow turn
olive). The other tones follow tone 4 part of the way. In dark, a tone keeps its place: 1 is still the most subtle,
so the scale runs dark to light.

- **Text on a colour:** use `textOn(key)`. It gives `--mini-on-tone-{1…5}` (the page's text on tones 1–3, the inverse
  on 5) and, on tone 4, the hue's own `--mini-on-{hue}-4` (white or dark, as above). At least 4.5:1 in both themes,
  for every hue (tested).
- **Saving a colour:** save its key, `"blue-3"`, never the colour itself, so it follows the theme. A colour picked with
  the browser's colour picker is saved as it is (`"#3e63dd"`). It's drawn with its own hue and chroma at the tone
  nearest its lightness (it _snaps_), so it also has a dark colour and readable text.
- **In code** (`mini-ui/palette`):
  - `colorCss(key)` gives what to draw with: `var(--mini-blue-3)`, or a custom colour's `light-dark(…)`.
  - `textOn(key)` gives the text colour for it, and `parseColor(key)` and `snapTone(hex)` read a key.
  - `toneColor(hue, tone, theme)` gives a palette colour's OKLCH numbers, as a screen draws it.
  - `paletteSwatches(tones?, hues?)` lists the colours for `<mini-swatches columns="12">` (the first twelve hues, all
    60), or one tone for a row (`paletteSwatches([3])`); `hues: HUES` for all eighteen (`FIRST_HUES`: the twelve).
- **Changing it:** the numbers are in `src/palette.ts` (`HUES`: angle, chroma, tone 4's lightness; `TONE_SCALE`). Run
  `pnpm palette` to write them into `css/tokens.css`. A test checks the two match, and that the text contrast holds.
- **The tokens follow the page's theme** wherever they're used. A part of a page shown in the other theme
  (`color-scheme` on it) uses the values themselves: `toneValue(hue, tone)`. The demo does this to show both themes
  side by side.

## Tokens

- **Colours**: `bg`, `surface`, `surface-muted` (hover, wells), `text`, `text-muted`, `border`, `accent`,
  `accent-text`, `ok`, `warn`, `danger`, and the text on each status's fill (`ok-text`, `warn-text`, `danger-text`,
  at least 4.5:1, tested), and `backdrop` (what dims the page
  behind a dialog). Each is written once as `light-dark(light, dark)`.
- **Made from them** (see-through, so they work over any background, and they follow an app's own colours):
  - `--mini-fill` (the text's colour at 7%: a hover, a track, a chip) and `--mini-fill-strong` (12%: pressed, a handle);
  - `--mini-accent-faint` (8%: a hover in the accent), `--mini-accent-soft` (15%: selected, pressed, a focus ring, a
    badge) and `--mini-accent-line` (40%: a border, a ring, a bar);
  - `--mini-ok-soft`, `--mini-warn-soft`, `--mini-danger-soft` (15%: a badge or a note in that status);
  - `--mini-inverse` and `--mini-inverse-text`: an inverted surface (the text's colour behind the page's), for what
    floats over the page and must stand out from it: a toast, a tooltip.

  Use these rather than a `color-mix()` of your own, so the same tint looks the same everywhere. They're worked out
  on `:root`: an app sets the colours they're made from there (its theme file), not on an element inside the page.
- **Text on a tone**: `--mini-on-tone-1…5` and `--mini-on-{hue}-4` (see Palette).
- **Spacing**: `--mini-space-1…5` = 4, 8, 16, 24, 48 px (Bootstrap's scale; the spacing utilities use the same steps).
- **Type**: `--mini-text-2xs`, `-xs`, `-sm`, `-base`, `-md`, `-lg`, `-xl`, `-2xl` = 11, 12, 13, 14, 15, 17, 20, 28 px;
  body text is `md`, as are fields; buttons, segments and menu items are `base`; `2xs` is for the smallest labels (a
  count, a badge). Weights: `--mini-weight-normal`, `-medium`, `-semibold`, `-bold`, `-heavy` = 400, 500, 600, 700,
  800. `--mini-text-input` (16 px) is fields' text on touch screens, so iOS doesn't zoom in on focus. Fonts:
  `--mini-font-ui`, `--mini-font-mono`, `--mini-font-serif`, and `--mini-font-rtl` (not set by default: a font for
  right-to-left text in `.mini-prose`). `--mini-link-underline-offset` places links' underlines.
- **Radii**: `--mini-radius-sm` 8, `--mini-radius` 12, `-lg` 16, `-pill`. **Shadows**: `--mini-shadow`,
  `--mini-shadow-pop`.
- **Sizes**: `--mini-control-h` 34 and `--mini-control-h-sm` 28, `--mini-tool-size` 32 (an icon button),
  `--mini-hit` 24 (the least tap area, `.mini-hit`), `--mini-page-width`, `--mini-side-width`, `--mini-gutter`,
  `--mini-icon-stroke`. On a touch screen they grow (see below).
- **Images**: `--mini-select-chevron` (a select's arrow, light and dark) and `--mini-check-mark` (a check's shape, used
  as a mask, so it takes the element's colour).

Rules for code that uses them: use a token wherever one exists (no raw colours or sizes), don't alias tokens
(`--accent: var(--mini-accent)`), and use the kit's classes rather than new versions of them.

## Touch screens

On a touch screen (`pointer: coarse`: a phone or a tablet, not a laptop with a touch screen) a finger needs more room
than a mouse, so the sizes grow to 44 px, Apple's and WCAG's size for touch:

| Token                 | Mouse | Touch |
| --------------------- | ----- | ----- |
| `--mini-control-h`    | 34    | 44    |
| `--mini-control-h-sm` | 28    | 36    |
| `--mini-tool-size`    | 32    | 40    |
| `--mini-hit`          | 24    | 44    |

The kit's controls and the components follow them: buttons are 44px tall, icon buttons and day cells 40px. Fields'
text is `--mini-text-input` (16 px) there, as iOS zooms in on a field with smaller text, and menu items and segments
are as tall as a button. A control drawn smaller than a finger (a checkbox, a little icon) takes `.mini-hit`: it taps
as `--mini-hit` across, drawn as it is (`.mini-check3` has it already). Code with its own controls sizes them by the
same tokens, so they grow too.

## Light and dark

By default the page follows the system setting. `applyTheme('light' | 'dark' | 'system')` sets `data-theme` on
`<html>`, which switches `color-scheme` and with it every `light-dark()` token. Shadow roots inherit it. Components
with palettes of their own call `followPageTheme(this)` to mirror `data-theme` onto their host. `colorsCss()` and
`applyColors()` apply a person's own colours (background, surface, text, lines, accent), per mode.

`light-dark()` needs a browser from 2024 or later (Chrome 123, Safari 17.5, Firefox 120).

## An app's own look

The tokens are the **chrome**: what every app shares (toolbars, menus, dialogs, panels). An app can set any of them to
its own values on `:root` (its accent, its font, its own dark palette). Since `light-dark()` takes both values, an app
that changes only one mode repeats mini-ui's value for the other.

What an app draws (cards, nodes, branches) is its own, with its own variables named for the app and its own themes.
Those can start from the tokens.

### The mini layer

Every rule in mini-ui's stylesheets is in a cascade layer, `@layer mini`. A page's own CSS, outside any layer, wins
over it whatever its specificity or the order the files load in: `.mini-btn { border-radius: 0 }` in an app's
stylesheet just works. The flip side: a broad rule of the page's (`button { background: none }`) wins too, so keep
resets to elements mini-ui doesn't style, or put them in a layer of their own before mini's
(`@layer reset, mini;`). Inside a component's shadow root its own CSS wins over the kit the same way.

### A part of the page

The kit's main classes read tokens of their own before the global ones, so a part of the page (or one element) can
look different without new classes: set them on anything, and they reach everything inside it, components included.

| Class                       | Its tokens (and what they fall back to)                                                                                                                                    |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.mini-btn`                 | `--mini-btn-bg` (surface), `-color` (text), `-border` (border), `-radius` (radius-sm), `-h` (control-h), `-px` (12px), `-weight` (medium); the variants keep their colours |
| `.mini-field`               | `--mini-field-bg` (surface), `-border` (border), `-radius` (radius-sm), `-h` (control-h)                                                                                   |
| `.mini-card`                | `--mini-card-bg` (surface), `-border` (border), `-radius` (radius), `-pad` (space-3), `-shadow` (shadow)                                                                   |
| `.mini-menu`, `<mini-menu>` | `--mini-menu-bg` (surface), `-radius` (10px), `-shadow` (shadow-pop)                                                                                                       |
| `.mini-badge`               | `--mini-badge-radius` (radius-pill)                                                                                                                                        |
| `.mini-tool`                | `--mini-tool-radius` (7px); its size is the token `--mini-tool-size`                                                                                                       |

```css
.settings {
  --mini-btn-radius: var(--mini-radius-pill);
  --mini-card-shadow: none;
}
```

Each component lists its own (`--mini-date-*`, `--mini-swatch-*`, `--mini-editor-*`…) with it, below.

### Motion and stacking

| Token                                                       | What                                                                                                      |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `--mini-duration-fast`, `-duration`, `-duration-slow`       | 120ms (a dialog fades in), 150ms (a menu, a toast, a switch), 380ms (the drawer slides)                   |
| `--mini-ease`, `--mini-ease-spring`                         | `ease-out`; a spring that overshoots a little (the drawer)                                                |
| `--mini-z-drawer`, `-menu`, `-popover`, `-dialog`, `-toast` | 100, 200, 300 (a floating toolbar, a tooltip), 400, 500: lowest first; an app's own layers go in the gaps |

With reduced motion (the system setting) every duration is 0: nothing slides or fades. Code of an app's own that
moves uses the same tokens, so it stops too.

## Components

### `<mini-toast>` and `<mini-dialog>`

| Element / export                          | What                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `<mini-toast>`, `toast(text, options?)`   | A short message at the bottom of the screen. Options: `action` (a button such as "Undo") and `onAction`; `ms` (2.6 s, or 5 s with an action; 0 keeps it until `hideToast()` or another toast). `tone` (`accent`, `ok`, `warn`, `danger`): a solid fill in it with its icon, so the meaning doesn't rest on colour alone. A number is `ms`. Colours without a tone: `--mini-toast-bg`, `--mini-toast-color` (default: the inverted surface) |
| `hideToast()`                             | Hide the toast now                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `<mini-dialog>`, `confirmDialog(options)` | "Are you sure?" in the page. Resolves `true` when confirmed. Enter confirms (the button has focus); Esc or a click outside cancels. While it's open, Tab moves between its two buttons only and Esc works wherever focus is. `danger` makes the button solid red                                                                                                                                                                           |
| `isDialogOpen()`, `closeDialog(ok)`       | For keyboard handlers that should pause while a question is open                                                                                                                                                                                                                                                                                                                                                                           |
| `focusedElement()`, `isTyping()`          | The element that really has focus, also inside components' shadow roots; whether someone is typing: an app's shortcuts should stand down then                                                                                                                                                                                                                                                                                              |

**mini's `data-confirm` with `<mini-dialog>`** (mini v0.6): set `config.confirm` once, and every `data-confirm` asks
in the page instead of the browser's popup. The attributes for the rest (`data-confirm-label`, `data-danger`…) are your
own to choose:

```ts
import { config } from 'mini'
import { confirmDialog } from 'mini-ui'

config.confirm = (message, source) =>
  confirmDialog({
    title: message,
    confirmLabel: source.getAttribute('data-confirm-label') ?? undefined,
    danger: source.hasAttribute('data-danger'),
  })
```

```html
<button data-delete="/items/7" data-confirm="Delete this item?" data-confirm-label="Delete" data-danger>Delete</button>
```

### `<mini-date-picker>`

A month of days to pick from, with ‹ › to move between months. Days are text in local time (`2026-11-21`).

```ts
html`<mini-date-picker
  .value=${item.date ?? ''}
  month-pick
  clearable
  .shortcuts=${[{ key: 'today', label: 'Today' }]}
  @pick=${(e) => setDate(e.detail.value)}
  @shortcut=${(e) => …}
></mini-date-picker>`
```

| Attribute / property      | What                                                                                                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                   | The picked day (`2026-11-21`), or a whole month (`2026-11`) with `month-pick`                                                                                  |
| `month`                   | The month shown. Without it, the picker opens on the value's month (or today's) and moves itself; with it, ‹ › only send `month` and the app sets the next one |
| `rangeStart`, `rangeEnd`  | Days drawn as a band (an event from its start to its end)                                                                                                      |
| `min`                     | Days before it can't be picked                                                                                                                                 |
| `shortcuts`               | Buttons under the days, `[{ key, label }]`: pressing one sends `shortcut` with its `key`; the app decides what it means                                        |
| `month-pick`, `clearable` | An "All of Nov" button (picks the whole month), a Clear button (while there's a value)                                                                         |

Events: `pick` with `detail.value` (a day, a month, or `null` for Clear), `shortcut` with `detail.key`, `month` with
`detail.month`. Days are buttons, so Tab reaches them and Enter or Space picks one; an app whose shortcuts listen on the
whole page should leave the picker's keys alone.

Colours: `--mini-date-picked-bg` and `--mini-date-picked-color` (default: the accent and the text on it), `--mini-date-range-bg`.
Sizes: `--mini-date-cell` (a day's width, 38 px; `1fr` fills the width given), `--mini-date-cell-height` (34 px) and
`--mini-date-foot-basis` (`0%`: the buttons under the days share a row equally; `auto`: each as wide as its label,
wrapping as needed).

### `<mini-menu>`

A pop-up menu around the app's own items: they stay its children (light DOM), so their markup and styles are the app's.
The menu brings a frame (the surface, a border, 12 px corners, the pop-up shadow; an app's CSS on the element wins) and
the behaviour.

```ts
html`<button id="more" aria-haspopup="menu" @click=${() => (open.value = !open.value)}>⋯</button>
  <mini-menu .open=${open.value} @close=${() => (open.value = false)}>
    <button role="menuitem" @click=${exportBackup}>Export backup</button>
    …
  </mini-menu>`
```

| Attribute / property | What                                                                                                                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`               | Shows it. Closed, it's `display: none` whatever the app's CSS says, so its items can't be tabbed to                                                                          |
| `anchor`             | The button that opens it, as a CSS selector looked up from the menu's parent outwards (`.more` finds the one in the same list). Without it: the element just before the menu |
| `placement`          | `anchor` (default): in the top layer, at the anchor; `none`: in the page, where the app's CSS puts it                                                                        |

While it's open: a press outside it (and outside the anchor) closes it; Escape closes it before the page's own Escape
sees it, and puts focus back on the anchor; ↓ ↑ Home End move between the items (from the anchor too), wrapping;
Tab away closes it. Opened from the keyboard (the anchor has a focus ring), focus starts on the first item. Activating
an item with `role="menuitem"` closes it; other controls in it (a switch, a row of colours) leave it open. Each close
sends `close` with `detail.reason` (`outside`, `escape`, `blur`, `pick`), and the anchor's `aria-expanded` follows
`open`. It fades in.

It opens in the top layer (the browser's popover), so no `overflow: hidden` around it cuts it and no z-index is
needed, placed at its anchor: under it, over it when there's no room below, always inside the window, and kept there as
the page scrolls. With `placement="none"` it's an element in the page instead, placed by the app's own CSS (fixed in
a corner, say); `--mini-z-menu` stacks it then.

### `<mini-drawer>`

A panel at the left edge that slides in and out, around the app's own content (its children, light DOM: a header, a
list, a footer…), like `<mini-menu>`.

```ts
html`<mini-drawer aria-label="Lists" role="complementary" anchor="#listsButton" .open=${open.value}>…</mini-drawer>`
```

| Attribute / property | What                                                                                                                                                                                                                             |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`               | Shows it: slides in. Closed, it slides out and is then hidden, so nothing in it can be tabbed to. It doesn't slide when the page opens with it open                                                                              |
| `anchor`             | The button that opens it (a selector, nearest first). Focus goes back to it when the drawer closes with focus inside; its `aria-expanded` follows `open` unless it's a toggle (`aria-pressed`)                                   |
| `dismissable`        | A press outside it closes it, and so does Escape while focus is in it and nobody is typing (a rename field keeps its own Escape). Without it, it stays until the app closes it (a list beside the main view, say)                |
| `keep`               | A selector for things outside it that don't count as outside: `mini-toast, mini-dialog`, say                                                                                                                                     |
| `full`               | Full screen: as wide as the window allows (the same gap on the right as on the left), up to `--mini-drawer-full-width` (760 px), still a floating card. The app decides when (on a phone, an expand button) and what's behind it |

When it closes itself it sends `close` with `detail.reason` (`outside` or `escape`). The frame (the surface, a border,
14 px corners, the pop-up shadow) and the place are `--mini-drawer-top` (12 px), `--mini-drawer-width` (320 px) and
`--mini-drawer-gap` (12 px, from the left and the bottom); an app's CSS on the element wins. Reduced motion: no slide.

### `<mini-swatches>`

A row of colours to pick from. The app brings its own colours and decides what a key means (palette keys, presets,
its own variables: `var(--my-c0)`, so light and dark both work).

```ts
html`<mini-swatches
  .colors=${[{ key: 'red', color: '#e2553a', label: 'Red' }, …]}
  .value=${item.color ?? ''}
  @pick=${(e) => setColor(e.detail.value)}
></mini-swatches>`
```

| Attribute / property | What                                                                                                                                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colors`             | `[{ key, color, label }]`, in order; `color` is any CSS colour, `label` its name (title and screen readers)                                                                                               |
| `value`              | The key picked now; `''` marks the Automatic swatch                                                                                                                                                       |
| `mixed`              | Mark nothing (several items with different colours)                                                                                                                                                       |
| `auto`               | An "Automatic" swatch first, a ring of the colours: sends `pick` with `value: null`                                                                                                                       |
| `custom`             | A colour (`#rrggbb`) for a custom-colour ring, first and set apart: sends `custom` with `detail.color` as it changes                                                                                      |
| `none`, `none-on`    | The label of a "none" swatch at the end, set apart ("No colour: follow the parent", say), and its mark: sends `none`                                                                                      |
| `columns`            | A grid this many columns wide, the extras (custom, Automatic, none) in a row above it; ← → ↑ ↓ move between the colours. The palette: `columns="12"` with `paletteSwatches()`, hues across and tones down |

Events: `pick` with `detail.value` (a key, or `null` for Automatic), `custom` with `detail.color`, `none`. The picked
swatch has a ring in the text colour. Swatches are buttons: Tab reaches them, Enter or Space picks one.

Sizes: `--mini-swatch-size` (24 px) and `--mini-swatch-gap` (6 px). `--mini-swatch-auto` replaces the Automatic ring,
`--mini-swatch-none-color` the line across "none" (red by default). The separators are part `sep`: in a toolbar,
`mini-swatches::part(sep) { width: 100%; height: 1px }` turns them into lines across.

### `<mini-textedit>`

Plain text edited in place: a name, a title, a row's text (`import 'mini-ui/textedit'`). It shows a line of wrapping
text, or edits it with the same size and wrapping, so nothing moves when editing starts. The app keeps the text and
the editing state; it draws what it's given and reports what the person did.

```ts
html`<mini-textedit .value=${list.name} editable select="all" .state=${editing ? 'edit' : 'preview'}
  @edit=${() => (editing = true)} @commit=${(e) => rename(e.detail.value)} @cancel=${() => (editing = false)}
></mini-textedit>`
```

`value`, `edit-text` (what editing starts with), `placeholder`, `editable`, `state` (`preview` or `edit`), `select`
(`end`, `all`, `start`, `point`), `.parser`, `line` (preview on one line, cut with …). Events: `edit` (double-click),
`input`, `commit` (`how`: `enter`, `tab`, `shift-tab`, `blur`; `parsed` with a parser), `cancel` (`original`),
`next` (Shift+Enter: the app may move on to a second field, such as a note), `leave` (Up on the first line, Down on the
last). The keys it handles stop there; Enter with Ctrl, ⌘ or Alt, and every other key, reach the app. Enter while
composing (IME) is typing. Paste is plain text on one line.

**A title parser** is the app's: what it reads out of typed text (#tags, @dates, anything else) and how it writes it
back. It's a `TextParser` (`read`, `write`, `marks`; the type is exported from `mini-ui`), given to `<mini-textedit>`
and `<mini-add-row>` as `.parser`: it tints what it understood while typing, and `commit` carries what it read.
`test/text-parser.ts` is an example: #tags and @dates.

### `<mini-md-editor>`

Markdown in two modes (`import 'mini-ui/md-editor'`): `preview` (formatted through `renderMarkdown`; task boxes tick
without editing, sending `change` with the new text) and `edit`. The app switches them with `state`.

```ts
html`<mini-md-editor .value=${item.note} editable .state=${editing ? 'edit' : 'preview'}
  @edit=${() => (editing = true)} @change=${(e) => save(e.detail.value)} @commit=${(e) => save(e.detail.value)}
></mini-md-editor>`
```

It edits with the rich editor (`editor="rich"`, the default: formatted as you type, the same editor as
`<mini-html-editor>`, kept as markdown, its toolbar floating above the `anchor`, the md editor itself by default), or
with a text box (`editor="text"`, or `format="plain"`: the markdown as typed, lists carried on, ⌘B ⌘I ⌘K). The rich
editor loads the first time it's needed: an editable md editor loads it in idle time, and `preloadEditor(true, true)`
loads it at once (a page that starts editing straight away); the preview stays until it's ready, so nothing blinks.

`value`, `format` (`markdown` or `plain`), `placeholder`, `editable`, `state`, `select`, `enter` (`commit`: Enter
finishes, Shift+Enter is a new paragraph or list item; `newline`: Enter is a new line, ⌘Enter finishes), `toolbar`
(`top`, `bottom`, `docked`, `none`), `omit` (rich: commands left out of its toolbar, `check`), `anchor`, `line` (one
line, cut; markdown's marks left out: `oneLine`, and `inlineText` for a line of it), `clamp` (as formatted, cut after
`--mini-md-lines`, default 3); `--mini-md-edit-color`, the rich editor's text colour (default `--mini-text`; the text
box takes the md editor's own). Events: `edit`, `input`, `commit` (`enter` or `blur`), `cancel`, `leave` (Backspace
when empty, Up at the very start), `change`. Either editor sits behind `MdEngine` (`md-engine.ts`: mount, value,
focus, run, atStart, destroy; `md-rich.ts` is the rich one), and `.engine` takes another. While editing, it keeps
the preview's size: the same line height and checkboxes.

### `<mini-add-row>`

A row to add things by typing (`import 'mini-ui/add-row'`): a +, the text (it wraps), and the app's own controls at
its start or end (`slot="start"`, `slot="end"`). Quiet until it's used: no box at rest, a light shade under the
pointer, a filled field with the focus ring while typing, so it doesn't look like one of the cards or rows it adds.

```ts
html`<mini-add-row placeholder="Add a task" plus="end" .parser=${parser} @add=${(e) => add(e.detail.value)}>
  <button slot="start">…</button>
</mini-add-row>`
```

`placeholder`, `plus` (`start`, the default: a mark before the text; `end`: after it, a button that adds what's typed),
`.parser` (a title parser: tints what it understood while typing). Events: `add` (`{ value, parsed? }`: Enter or
Shift+Enter with something typed; the field empties and keeps the focus, ready for the next), `input` (`{ value }`).
Esc empties it and leaves. Enter with Ctrl, ⌘ or Alt reaches the app; while composing (IME) Enter is typing; paste is
plain text on one line. A click on the row (not its slots) and `.focus()` put the caret in the text. Restyle with
`--mini-add-h` (its least height, `--mini-control-h`), `--mini-add-hover`, `--mini-edit-bg`, `--mini-edit-ring`,
`--mini-mark-tag`, `--mini-mark-date`, and `::part()` (`row`, `plus`, `edit`).

### `<mini-html-editor>`

An HTML document, edited as formatted text (`import 'mini-ui/html-editor'`): framed, with a toolbar, and kept as
HTML. The editing itself (`rich-editor.ts`) is shared with `<mini-md-editor>`.

```ts
html`<mini-html-editor tools="full" source count .value=${page.html}
  @input=${(e) => (draft = e.detail.value)} @commit=${(e) => save(e.detail.value)}></mini-html-editor>`
```

| Attribute / property       | What                                                                                                                                                                                                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                    | The HTML. Set it to load new content; what the editor sent back isn't reloaded, and nothing typed is lost to a re-render                                                                                                                                                  |
| `toolbar`                  | `docked` (in the frame; in a flush note, on one line), `top` or `bottom` (floating while it has focus, in the top layer, flipped when there's no room), `none`                                                                                                            |
| `omit`                     | Commands left out of the toolbar, space-separated (`check`: no checklist button)                                                                                                                                                                                          |
| `anchor`                   | What a floating toolbar sits above or below: a selector for an element around it (`.mini-card`, `li`) or the element itself; default the editor                                                                                                                           |
| `tools`                    | `notes` (in this order: bold, italic, struck, code, link, picture; lists, checklist, quote) or `full` (text, headings, quote, code block; bold, italic, underline, struck, code; alignment; lists, checklist; link, picture). Markdown leaves out underline and alignment |
| `flush`, `source`, `count` | No frame, padding or footer, one line a block; a button to edit the HTML itself (in a monospace font, a line a block, the blocks inside a block indented; cleaned as it's read back); a footer with words and characters                                                  |
| `placeholder`, `label`     | Shown while empty; what a screen reader calls it                                                                                                                                                                                                                          |

Events: `input` (`{ value }`, each change), `commit` (`{ value, how: 'blur' }`, leaving it after a change). Methods:
`focusText(at?)`, `run(command)`. ⌘K adds a link; Enter in an empty checklist item ends the list; paste keeps only what
it supports. HTML in (a value, a paste, the source view) goes through `cleanHTML` (`editor-format.ts`): links and
pictures only with http(s) addresses (links also mailto), no scripts, styles or event attributes. Looks (shared
with the md editor's rich mode):
`--mini-editor-min-height`, `--mini-editor-pad`, `--mini-editor-font`, `--mini-editor-code-font` (the source view's:
the mono font by default), the toolbar's `--mini-editor-tool` (a button),
`--mini-editor-tool-icon` (its icon), `--mini-editor-tool-radius` and `--mini-editor-bar-radius` (a floating bar),
`--mini-glass`; parts `frame`, `content`, `toolbar`. Selection inside its shadow root is read each browser's way
(`getSelection` on the root, `getComposedRanges`, the document's); formatting uses the browser's editing commands,
which vary a little by browser.

### Icons

Lucide's line icons (https://lucide.dev, ISC licence). mini-ui needs no icon package: the ones it uses are copied into
`src/generated/lucide.ts` (with Lucide's licence). It doesn't try to have every icon an app needs: it has the everyday
ones for controls, and an app imports any other from `lucide` (only what it imports is bundled).

- **Control icons**, in `mini-ui/icons` under their Lucide names: `X`, `Plus`, `Minus`, `Check`, `ChevronDown`,
  `ChevronUp`, `ChevronLeft`, `ChevronRight`, `Search`, `Settings`, `Trash2`, `Pencil`, `Ellipsis`,
  `EllipsisVertical`, `Menu`, `Copy`, `Download`, `Upload`, `ExternalLink`.
- **Any other icon**: `pnpm add lucide` in the app, then `import { Rocket } from 'lucide'`. `icon()` draws both kinds.
- **Icons by name** (what people pick, saved in their data): the app names its icons with `iconSet()`, for
  `<mini-icon-picker>` and to draw a saved name.

```ts
import { icon, iconSet, X } from 'mini-ui/icons'
import { Cake, CircleHelp, Dumbbell, Star } from 'lucide'

html`<button class="mini-tool" aria-label="Close">${icon(X, 16)}</button>`

export const itemIcons = iconSet(
  { star: Star, cake: Cake, dumbbell: Dumbbell, 'circle-help': CircleHelp },
  {
    groups: [
      ['Mark', ['star']],
      ['Life', ['cake', 'dumbbell']],
      ['Status', ['circle-help']],
    ], // the picker's headings
    words: { dumbbell: 'gym workout' }, // search words (names are always searched)
    aliases: { 'circle-question-mark': 'circle-help' }, // older names, still drawn
  },
)
html`${itemIcons.icon(item.icon, 14)}` // nothing for an unknown name
```

| Export                                       | What                                                                                                                                        |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `icon(node, size?, label?)`                  | A Lucide icon for mini templates (`size` 18 by default; `null` leaves it to CSS)                                                            |
| `iconSvg(node, size?, label?)`               | The same as SVG markup (`''` for none)                                                                                                      |
| `iconSet(icons, { groups, words, aliases })` | An app's icons by name: `.icon(name, size?, label?)`, `.svg(…)`, `.name(name)` (the name now, through an older one, or null), `.node(name)` |
| `iconLabel(name)`                            | `map-pin` → `map pin`                                                                                                                       |
| `controlIcon`, `controlIconSvg`              | Older names for `icon`, `iconSvg`                                                                                                           |

An icon is hidden from screen readers unless it has a `label` (an icon that means something on its own, with no text
beside it). Names saved in people's data must keep working: never rename one in a set; when Lucide renames an icon,
keep your name for it, or put the old name in `aliases`.

### `<mini-icon-picker>`

```ts
html`<mini-icon-picker .icons=${itemIcons} .value=${item.icon ?? ''} @pick=${(e) => setIcon(e.detail.icon)}></mini-icon-picker>`
html`<mini-icon-picker compact noremove .icons=${{ phone: Phone, plane: Plane }} @pick=${…}></mini-icon-picker>`
```

| Attribute / property   | What                                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `icons`                | The icons to pick from: an `iconSet()`, or a plain map of name → Lucide icon (one grid, no headings)                     |
| `value`                | The icon now (`''` for none); an older name is found too (the set's `aliases`)                                           |
| (default: full)        | The set's groups under their headings, a search box (name, group or search word; Enter takes the first found) and Remove |
| `compact`              | One grid: no headings, no search                                                                                         |
| `groups`               | Only these groups: `groups='["Mark","Status"]'` or `.groups=${[…]}`                                                      |
| `nosearch`, `noremove` | Hide the search box, the Remove button                                                                                   |

It sends `pick` with `detail.icon`: the name picked, or `null` for Remove. `picker.focus()` focuses the search box. The
picked icon's colours are `--mini-picked-bg` and `--mini-picked-color` (default: the accent).

Sizes: `--mini-icon-cell` (a button, 40 px), `--mini-icon-glyph` (the icon in it, 20 px) and `--mini-icon-list-height`
(before the list scrolls, 290 px); a small floating toolbar might use 34, 18 and 184 px. Keys typed in the picker
still reach the page (with `<mini-icon-picker>` as their target), so an app's shortcuts should check `isTyping()`, or
stop them at the picker.

## Working on it

```sh
pnpm dev        # the demo page
pnpm test       # all the tests: test:unit (a simulated DOM, most of them) and test:browser (Chromium, WebKit)
pnpm build      # dist/: the JavaScript and the type declarations
pnpm typecheck
pnpm check      # Biome
pnpm css        # after changing a file in css/: writes src/generated/css.ts
pnpm icons      # after a component imports another Lucide icon: writes src/generated/lucide.ts
pnpm palette    # after changing the palette's numbers: writes them into css/tokens.css
pnpm size       # what each import costs a page, against its budget
```

## Size

`pnpm size` builds each import as an app's production build would (minified, gzipped, mini left out: the app has it
already) and fails when one is over its budget:

| Import                                                                 | Budget, KB gzipped |
| ---------------------------------------------------------------------- | -----------------: |
| A typical page: the CSS, the main import, the date picker and swatches |                 20 |
| The page CSS: tokens, base and kit                                     |                 10 |
| `mini-ui` (toast, dialog, menu, drawer)                                |                  8 |
| `mini-ui/date-picker`, `/swatches`                                     |             4 each |
| `mini-ui/add-row`                                                      |                  5 |
| `mini-ui/icons` (all of it; a few control icons and `icon()`: 1)       |                  2 |
| `mini-ui/icon-picker`                                                  |                  4 |
| `mini-ui/textedit`, `mini-ui/md-editor`                                |               4, 8 |
| `mini-ui/html-editor`, or the md editor's rich editor when it loads    |                 20 |
| `mini-ui/kit`, `/check`, `/theme`, `/palette`, `/markdown`             |    8, 2, 1.5, 3, 2 |

## Licence

MIT. The icons are Lucide's (ISC; some from Feather, MIT): their licence is in `src/generated/lucide.ts`.
