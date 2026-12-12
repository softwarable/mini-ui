# mini-ui

A UI kit for [mini](https://github.com/softwarable/mini_ts): design tokens, a small CSS kit, and the components a
larger app needs (toast, dialog, menu, drawer, date and colour and icon pickers, a rich text editor). Everything is
themed by CSS variables (`--mini-*`): set them to change how it looks. Light and dark are built in, and so are touch
sizes.

mini is the only dependency. The components are mini components, drawn in shadow roots on the tokens, so a page's own
CSS can't change them by accident; the kit's classes work in a page or inside a component.

Every class and component, live: `pnpm dev` (the demo page, `demo/`).

## What's in it

| Part                                | What                                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `mini-ui/tokens.css`                | The tokens (`--mini-*`): colours, the palette, fonts, spacing, type, radii, shadows, sizes              |
| `mini-ui/base.css`                  | The page itself: reset, background, text                                                                |
| `mini-ui/kit.css`, `mini-ui/kit`    | Layout, spacing utilities and controls (`.mini-btn`, `.mini-card`…), as a stylesheet or as text         |
| `mini-ui` (the main import)         | `<mini-toast>`, `<mini-dialog>`, `<mini-menu>`, `<mini-drawer>`; `isTyping()`; the title parser's types |
| `mini-ui/date-picker`, `/swatches`  | `<mini-date-picker>`, `<mini-swatches>`                                                                 |
| `mini-ui/icons`, `/icon-picker`     | `icon()` by Lucide icon or by item icon name, and the catalogue; `<mini-icon-picker>`                   |
| `mini-ui/node`, `/title`, `/note`   | One node for every app (a card, a row, a map node), its title and its note                              |
| `mini-ui/add-row`, `mini-ui/editor` | A row to add things by typing; rich text                                                                |
| `mini-ui/check`                     | `check3()`: a three-state checkbox (to do, doing, done)                                                 |
| `mini-ui/theme`                     | `applyTheme()` (system, light or dark), custom colours, `followPageTheme()`                             |
| `mini-ui/palette`                   | The palette: 18 hues × 5 tones (`--mini-blue-3`…), keys, custom colours                                 |
| `mini-ui/markdown`                  | The markdown that notes are stored in: `renderMarkdown()`, `parseMarkdown()`, `toggleTask()`            |

## Installing

mini-ui is pinned by tag, like mini, and needs mini v0.4.0 or later beside it:

```json
"dependencies": {
  "mini": "github:softwarable/mini_ts#v0.4.0",
  "mini-ui": "github:softwarable/mini-ui#v0.1.0"
}
```

Both are TypeScript source (their `source` export). A bundler reads it with that condition: in Vite,
`resolve: { conditions: ['source', ...defaultClientConditions] }`; in TypeScript, `"customConditions": ["source"]`.

## Using it

The page loads the tokens and the base, once:

```ts
import 'mini-ui/tokens.css'
import 'mini-ui/base.css'
```

Each import defines its elements, so a page carries only what it uses: the main import is the toast, dialog, menu
and drawer; the pickers, icons, node, add row and editor have their own (see What's in it). Put the toast and the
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

**Your own components with a shadow root** (mini's default) add the kit to their styles, then only what's their own:

```ts
import { kit } from 'mini-ui/kit'

class MyCard extends Component {
  static styles = kit + css`.total { font-weight: 600 }`
}
```

**In light DOM** (a page, or `static shadow = false`) load the kit as a page stylesheet instead; the same classes
apply:

```ts
import 'mini-ui/kit.css'
```

A `.mini-split` or `.mini-split-end` needs a size container around it (`container-type: inline-size`): a component's
`:host`, or the element that holds it in light DOM.

## Names

Everything public starts with `mini-`, so mini-ui can share a page with a project's own CSS:

- elements: `<mini-toast>`, `<mini-node>`…; variables: `--mini-*`;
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
- **Controls**: `.mini-btn` (`.primary`, `.ghost`, `.danger`, `.danger.armed`, `.sm`, `[aria-pressed]`),
  `.mini-tool`, `.mini-linkbtn`, `.mini-hit`, `.mini-field` (`.sm`), `label.mini-label`,
  `fieldset.mini-group > legend.mini-label`, `input.mini-switch`, `.mini-check3` (`.pie`), `.mini-seg`,
  `.mini-btn-group`, `.mini-input-group` (`.mini-input-group-text`, `.clear-field`), `.mini-stats > .mini-stat`
  (`.mini-stat-label`, `.mini-stat-value`, `.ok`, `.bad`), `.mini-meter > span` (`.soft`, `.bad`), `.mini-badge`
  (`.ok`, `.warn`, `.bad`, `.accent`), `.mini-menu` (`.item`, `hr`), `.mini-swatches` (`.none`, `.custom`, `.on`).
  Native selects get an inset arrow.
- **Messages**: `.mini-empty`, `.mini-hint`, `.mini-err`.
- **Prose**: `.mini-prose`: formatted text as a Markdown renderer writes it (`.md-image`, `.held`).
- **Text and the rest**: `.mini-lead`, `.mini-text-xs`, `-sm`, `-lg`, `.mini-text-muted`, `.mini-fw-normal`,
  `-semibold`, `.mini-text-center`, `-end`, `.mini-truncate`, `.mini-nowrap`, `.mini-d-none`, `-block`, `-flex`,
  `-grid`, `.mini-flex-1`, `.mini-flex-wrap`, `.mini-align-items-center`, `.mini-justify-content-between`, `-end`,
  `.mini-w-100`, `.mini-min-w-0`, `.mini-icon` (16px; `.mini-icon-lg` 20px).

Helpers in `mini-ui/kit`: `placeMenu()` and `placePopover()` (a popover at its button, inside the screen),
`clearDateField()` (the `.clear-field` button of a date or time field).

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
  `accent-text`, `ok`, `warn`, `danger`. Each is written once as `light-dark(light, dark)`.
- **Made from them** (see-through, so they work over any background, and they follow an app's own colours):
  - `--mini-fill` (the text's colour at 7%: a hover, a track, a chip) and `--mini-fill-strong` (12%: pressed, a handle);
  - `--mini-accent-faint` (8%: a hover in the accent), `--mini-accent-soft` (15%: selected, pressed, a focus ring, a
    badge) and `--mini-accent-line` (40%: a border, a ring, a bar);
  - `--mini-ok-soft`, `--mini-warn-soft`, `--mini-danger-soft` (15%: a badge or a note in that status).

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

## Components

### `<mini-toast>` and `<mini-dialog>`

| Element / export                          | What                                                                                                                                                                                                                                                       |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<mini-toast>`, `toast(text, options?)`   | A short message at the bottom of the screen. Options: `action` (a button such as "Undo") and `onAction`; `ms` (2.6 s, or 5 s with an action; 0 keeps it until `hideToast()` or another toast). A number is `ms`                                            |
| `hideToast()`                             | Hide the toast now                                                                                                                                                                                                                                         |
| `<mini-dialog>`, `confirmDialog(options)` | "Are you sure?" in the page. Resolves `true` when confirmed. Enter confirms (the button has focus); Esc or a click outside cancels. While it's open, Tab moves between its two buttons only and Esc works wherever focus is. `danger` makes the button red |
| `isDialogOpen()`, `closeDialog(ok)`       | For keyboard handlers that should pause while a question is open                                                                                                                                                                                           |
| `focusedElement()`, `isTyping()`          | The element that really has focus, also inside components' shadow roots; whether someone is typing: an app's shortcuts should stand down then                                                                                                              |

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

Colours: `--mini-date-picked-bg` and `--mini-date-picked-color` (default: the accent, white), `--mini-date-range-bg`.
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

While it's open: a press outside it (and outside the anchor) closes it; Escape closes it before the page's own Escape
sees it, and puts focus back on the anchor; ↓ ↑ Home End move between the items (from the anchor too), wrapping;
Tab away closes it. Opened from the keyboard (the anchor has a focus ring), focus starts on the first item. Activating
an item with `role="menuitem"` closes it; other controls in it (a switch, a row of colours) leave it open. Each close
sends `close` with `detail.reason` (`outside`, `escape`, `blur`, `pick`), and the anchor's `aria-expanded` follows
`open`. It fades in. The app places it (under its button, say, or fixed in a corner).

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

### `<mini-node>`, `<mini-title>`, `<mini-note>`

One node for every app: a map node, an outline or column row, a board card, a calendar item. Not in the main import:
`import 'mini-ui/node'` defines all three, `mini-ui/title` and `mini-ui/note` one each. The note's editor loads the
first time a note is edited.

The app keeps the data, the selection, the position and size (on the element), and the editing state; the node draws
what it's given and reports what the person did.

```ts
import { dateChip, linkChip, tagChips, textChip } from 'mini-ui/node'

html`<mini-node
  .title=${it.title} .note=${it.note} .icon=${it.icon} color="blue-4"
  marker="check" .status=${it.status}
  .overline=${tagChips(it.tags)} overline-border
  .badges=${[dateChip(it.when, { tone: 'soon' })]}
  .chips=${[linkChip('Docs', { id: 'n42' })]}
  editable .state=${editing ? 'edit' : 'preview'} .editing=${'title'}
  .editText=${parser.write(it)} .parser=${parser}
  @edit=${…} @commit=${(e) => save(e.detail.parsed)} @cancel=${…} @status=${(e) => setStatus(e.detail.next)} @chip=${…}
>
  <span slot="end" class="mini-badge">3</span>
</mini-node>`
```

| `<mini-node>`                               | What                                                                                                                                                                                                                                                                                     |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`, `note`, `note-format`              | A `<mini-title>` and a `<mini-note>` (`markdown` or `plain`); an empty note is hidden unless it's being edited                                                                                                                                                                           |
| `icon`, `color`                             | An icon (an item icon's name or a Lucide icon); a palette key or `#rrggbb`, which sets `--mini-node-color` (the border, bar, marker and icon follow it)                                                                                                                                  |
| `marker`, `number`, `status`, `check-label` | `none`, `bullet`, `number`, or `check` (the three-state checkbox: `todo`, `doing`, `done`; `check-label`: what it says instead)                                                                                                                                                          |
| `.overline` `.badges` `.subline` `.chips`   | The four regions (`{ label, icon?, tone?, kind?, id?, href?, look?, inert? }`): above the title; badges on the right of the title row; under the title; chips at the bottom. An `inert` chip is only a label (not a button: no click, no Tab stop), for a row that is itself the control |
| `overline-border`                           | The overline sits on the top border (tags, say), its chips outlined                                                                                                                                                                                                                      |
| `layout`, `size`                            | `stack` (a card), `inline` (a row with the colour as a bar), `center`; `regular` or `compact`                                                                                                                                                                                            |
| `title-view`, `note-view`                   | The title in `full` (wraps), on one `line` (cut with …), or `flow` (wraps, running on under the badges); the note in `full`, on one `line`, cut after a few lines (`clamp`: `--mini-note-lines`, default 3), or `none`                                                                   |
| `tint`, `clear`, `flush`, `selected`        | A background in the colour; no background or border; no card at all (a list row: its title and note fields have no ring, `--mini-edit-ring` and `--mini-edit-bg` set them back); selected (a ring, or a band when flush)                                                                 |
| `editable`, `state`, `editing`, `note-open` | May be edited; `preview` or `edit`; `title` or `note`; the note's editor even when it's empty                                                                                                                                                                                            |
| `click-switch`                              | In edit, a single click on the title or the note (the one not typed in) asks for the caret there (the title at the pointer, the note at its end); without it, a double-click                                                                                                             |
| `edit-text`, `.parser`, `select`            | Passed to the title; `note-editor` (`rich`, `text`), `note-toolbar` (`top`, `bottom`, `docked`, `none`), `note-omit` and `note-enter` to the note                                                                                                                                        |
| Slots                                       | `start` (before the marker), `end` (end of the title row), `below`, `overlay` (placed by the app: handles)                                                                                                                                                                               |

Events: the title's and the note's (below), and `status` (`{ status, next }`: next is the usual next state, Shift or ⌘
straight to done), `marker` (`{ icon }`, an icon marker clicked), `chip` (`{ chip, region }`), `edit`
(`{ part: 'title' }`, a double-click on the node outside its text). Helpers: `tagChips(tags, look?)`,
`dateChip(when, { tone, look })` (written with `formatWhen`), `linkChip(label, { id | href })` ("→ Docs": a node the
app follows, or a page that opens; http, https and mailto only), `textChip(label)`. Restyle with `--mini-node-*`
(`color`, `bg`, `border`, `pad`, `radius`, `gap`, `ring`, `title-size`, `title-weight`, `title-lh` (the title's line
height, and the lead column's), `lead-width` and `lead-gap` (the marker and icon column: rows line up with or without
an icon), `note-size`, `note-color`, `icon-color`), `--mini-chip-bg` and `--mini-chip-color`, and `::part()` (`card`,
`title`, `note`, `icon`, `marker`, `chip`, and each region); link chips take `--mini-chip-link`.

**A title parser** is the app's: what it reads out of a typed title (#tags, @dates, anything else) and how it writes
it back. It's a `TitleParser` (`read`, `write`, `marks`; the type is exported from `mini-ui`), given to `<mini-title>`,
`<mini-node>` and `<mini-add-row>` as `.parser`. `test/title-parser.ts` is an example: #tags and @dates.

**`<mini-title>`** shows a line of wrapping text, or edits it in place with the same size and wrapping. `value`,
`edit-text` (what editing starts with), `placeholder`, `editable`, `state`, `select` (`end`, `all`, `start`, `point`),
`.parser`, `line` (preview on one line, cut with …). Events, each with `part: 'title'`: `edit` (double-click), `input`,
`commit` (`how`: `enter`, `tab`, `shift-tab`, `blur`; `parsed` with a parser), `cancel` (`original`), `note-open`
(Shift+Enter), `leave` (Up on the first line, Down on the last). The keys it handles stop there; Enter with Ctrl, ⌘ or
Alt, and every other key, reach the app. Enter while composing (IME) is typing. Paste is plain text on one line.

**`<mini-note>`** shows a note (markdown through `renderMarkdown`, tasks tick in preview: `change` with the new note;
or `plain`), or edits it. A markdown note is edited with a flush `<mini-editor>` (`editor="rich"`, the default:
formatted as you type, its toolbar floating above the `anchor`, `mini-node` by default; an editable note loads it in
idle time, and a node that starts editing loads it at once, so Shift+Enter into the note loses no keys; the preview
stays until it's ready, so nothing blinks); a plain note, or `editor="text"`, with the text box (markdown as typed,
lists carried on, ⌘B ⌘I ⌘K). `value`, `format`, `placeholder`, `editable`, `state`, `select`, `enter` (`commit`: Enter
finishes, Shift+Enter is a new paragraph or list item; `newline`: Enter is a new line, ⌘Enter finishes), `toolbar`
(`top`, `bottom`, `docked`, `none`), `omit` (rich: commands left out of its toolbar, `check`), `anchor`, `line` (one
line, cut; markdown's marks left out: `oneLine`, and `inlineText` for a line of it), `clamp` (as formatted, cut after
`--mini-note-lines`, default 3); `--mini-note-edit-color`, the rich editor's text colour (default `--mini-text`; the
text box takes the note's own). Events with `part: 'note'`: `edit`, `input`, `commit` (`enter` or `blur`), `cancel`,
`leave` (Backspace in an empty note, Up at its very start), `change`. Either editor sits behind `NoteEngine`
(`note-engine.ts`: mount, value, focus, run, atStart, destroy; `note-rich.ts` is the rich one), and `.engine` takes
another. While editing, the note keeps its preview's size: the same line height and checkboxes.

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

### `<mini-editor>`

Rich text, formatted as you type (`import 'mini-ui/editor'`): a note (flush, a small toolbar, kept as markdown) or a
document (framed, a fuller toolbar, kept as HTML).

```ts
html`<mini-editor flush format="markdown" toolbar="top" anchor="mini-node" .value=${note}
  @input=${(e) => (draft = e.detail.value)} @commit=${(e) => save(e.detail.value)}></mini-editor>`
html`<mini-editor tools="full" source count .value=${html}></mini-editor>`
```

| Attribute / property       | What                                                                                                                                                                                                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`, `format`          | The content: `html` (default) or `markdown` (`mini-ui/markdown`'s subset, as notes are stored). Set it to load new content; what the editor sent back isn't reloaded, and nothing typed is lost to a re-render                                                            |
| `toolbar`                  | `docked` (in the frame; in a flush note, on one line), `top` or `bottom` (floating while it has focus, in the top layer, flipped when there's no room), `none`                                                                                                            |
| `omit`                     | Commands left out of the toolbar, space-separated (`check`: no checklist button)                                                                                                                                                                                          |
| `anchor`                   | What a floating toolbar sits above or below: a selector for an element around it (`mini-node`, `.mini-card`) or the element itself; default the editor                                                                                                                    |
| `tools`                    | `notes` (in this order: bold, italic, struck, code, link, picture; lists, checklist, quote) or `full` (text, headings, quote, code block; bold, italic, underline, struck, code; alignment; lists, checklist; link, picture). Markdown leaves out underline and alignment |
| `flush`, `source`, `count` | No frame, padding or footer, one line a block; a button to edit the HTML or markdown itself; a footer with words and characters                                                                                                                                           |
| `placeholder`, `label`     | Shown while empty; what a screen reader calls it                                                                                                                                                                                                                          |

Events: `input` (`{ value }`, each change), `commit` (`{ value, how: 'blur' }`, leaving it after a change). Methods:
`focusText(at?)`, `run(command)`. ⌘K adds a link; Enter in an empty checklist item ends the list; paste keeps only what
it supports. HTML in (a value, a paste, the source view) goes through `cleanHTML` (`editor-format.ts`): links and
pictures only with http(s) addresses (links also mailto), no scripts, styles or event attributes. Markdown out
(`toMarkdown`) writes each block as a line, as notes are stored; `fromMarkdown` reads them back the same. Looks:
`--mini-editor-min-height`, `--mini-editor-pad`, `--mini-editor-font`, the toolbar's `--mini-editor-tool` (a button),
`--mini-editor-tool-icon` (its icon), `--mini-editor-tool-radius` and `--mini-editor-bar-radius` (a floating bar),
`--mini-glass`; parts `frame`, `content`, `toolbar`. Selection inside its shadow root is read each browser's way
(`getSelection` on the root, `getComposedRanges`, the document's); formatting uses the browser's editing commands,
which vary a little by browser.

### Icons

Lucide's line icons (https://lucide.dev, ISC licence). The ones mini-ui uses are copied into
`src/generated/lucide.ts` (with Lucide's licence), so it needs no icon package. Two kinds:

Import them from `mini-ui/icons` (`import { icon } from 'mini-ui/icons'`). That carries the item icons' catalogue
(about 10 KB gzipped); the components draw their own icons without it.

- **Icons for an app's own controls**: any Lucide icon. Import it from `lucide` in the app, then `icon(Plus, 16)`.
- **Item icons**, the ones people pick for an idea or an event and that get saved in their data: the catalogue in
  `icon-catalogue.ts` (132 icons in eight groups: Mark, Status, Work, Money, Tech, Places, Learn & create, Life), drawn
  by name: `icon(item.icon, 14)`. A name never goes away: when Lucide renames an icon, the old name goes into
  `ICON_ALIASES` (`circle-question-mark` draws `circle-help`).

| Export                                                    | What                                                                         |
| --------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `icon(ref, size?, label?)`                                | An icon for mini templates (`size` 18 by default; `null` leaves it to CSS)   |
| `iconSvg(ref, size?, label?)`                             | The same as SVG markup ('' for none or an unknown name)                      |
| `itemIconName(name)`                                      | An item icon's current name (through aliases), or null                       |
| `ITEM_ICONS`, `ICON_GROUPS`, `ICON_WORDS`, `ICON_ALIASES` | The catalogue: icons by name, the picker's groups, search words, older names |
| `iconLabel(name)`                                         | `map-pin` → `map pin`                                                        |

An icon is hidden from screen readers unless it has a `label` (an icon that means something on its own, with no text
beside it). To add an item icon: import it in `icon-catalogue.ts`, put it in a group (with its search words) and run
`pnpm icons`; never rename one.

### `<mini-icon-picker>`

```ts
html`<mini-icon-picker .value=${item.icon ?? ''} @pick=${(e) => setIcon(e.detail.icon)}></mini-icon-picker>`
html`<mini-icon-picker compact noremove .icons=${['phone', 'plane', 'book-open']} @pick=${…}></mini-icon-picker>`
```

| Attribute / property   | What                                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `value`                | The icon now (`''` for none); an older name is found too                                                         |
| (default: full)        | Every group under its heading, a search box (name, group or search word; Enter takes the first found) and Remove |
| `compact`              | One grid: no headings, no search                                                                                 |
| `groups`               | Only these groups: `groups='["Mark","Status"]'` or `.groups=${[…]}`                                              |
| `icons`                | Exactly these icons, in this order, instead of groups                                                            |
| `nosearch`, `noremove` | Hide the search box, the Remove button                                                                           |

It sends `pick` with `detail.icon`: the name picked, or `null` for Remove. `picker.focus()` focuses the search box. The
picked icon's colours are `--mini-picked-bg` and `--mini-picked-color` (default: the accent).

Sizes: `--mini-icon-cell` (a button, 40 px), `--mini-icon-glyph` (the icon in it, 20 px) and `--mini-icon-list-height`
(before the list scrolls, 290 px); a small floating toolbar might use 34, 18 and 184 px. Keys typed in the picker
still reach the page (with `<mini-icon-picker>` as their target), so an app's shortcuts should check `isTyping()`, or
stop them at the picker.

## Working on it

```sh
pnpm dev         # the demo page
pnpm test        # Vitest (happy-dom)
pnpm typecheck
pnpm check       # Biome
pnpm css         # after changing a file in css/: writes src/generated/css.ts
pnpm icons       # after importing another Lucide icon: writes src/generated/lucide.ts
pnpm palette     # after changing the palette's numbers: writes them into css/tokens.css
pnpm size        # what each import costs a page, against its budget
```

## Size

`pnpm size` builds each import as an app's production build would (minified, gzipped, mini left out: the app has it
already) and fails when one is over its budget:

| Import                                                                 | Budget, KB gzipped |
| ---------------------------------------------------------------------- | -----------------: |
| A typical page: the CSS, the main import, the date picker and swatches |                 20 |
| The page CSS: tokens, base and kit                                     |                  8 |
| `mini-ui` (toast, dialog, menu, drawer)                                |                  8 |
| `mini-ui/date-picker`, `/swatches`                                     |             4 each |
| `mini-ui/add-row`                                                      |                  5 |
| `mini-ui/icons` (the catalogue: about 10 of it)                        |                 12 |
| `mini-ui/icon-picker`                                                  |                 14 |
| `mini-ui/node` (with title, note and the catalogue)                    |                 26 |
| `mini-ui/editor`, or the note's editor when it loads                   |                 20 |
| `mini-ui/kit`, `/check`, `/theme`, `/palette`, `/markdown`             |    5, 2, 1.5, 3, 2 |

## Licence

MIT. The icons are Lucide's (ISC; some from Feather, MIT): their licence is in `src/generated/lucide.ts`.
