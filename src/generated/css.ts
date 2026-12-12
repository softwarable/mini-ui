// Written by scripts/css.ts (pnpm css) from the files in css/: don't edit.

/** css/kit.css, with select.css, control-groups.css and check.css in place. */
export const kitCss: string = `/* The kit: layout, spacing and the common controls, on the tokens (tokens.css). Every component adds it
   before its own styles (\`import { kit } from 'mini-ui/kit'\`; static styles = kit + css\`…\`), so a
   component only styles what is its own. Names follow Bootstrap where it has one.
   Light DOM (components that render into the page): load tokens.css, base.css and kit.css as page
   stylesheets instead; the same classes apply. A .mini-split or .mini-split-end needs a size container around it
   (container-type: inline-size): a component's :host, or the element that holds it.

   Spacing  Bootstrap's scale: 0 · 1 = 4px · 2 = 8px · 3 = 16px · 4 = 24px · 5 = 48px
            margin   m-0 · mt- mb- my- 0…5 · ms- me- 0…3 and auto · mx-auto
            padding  p- px- py- 0…4
            gap      gap-0…5
   Layout   .mini-page         a page's content: the gutters (--mini-gutter) and the space above and below; the
                          width cap (--mini-page-width) is the app shell's
            .mini-page-head    a page's title row: h1, then its actions at the end
            .mini-vstack       children one under another, 16px apart
            .mini-hstack       children in a row, centered, 8px apart, wrapping
            .mini-spacer       takes a row's free space (what follows goes to the end)
            .mini-cols         a grid with as many columns of at least --mini-col-min (260px) as fit
            .mini-cols-2 .mini-cols-3   two or three equal columns; one on a narrow screen
            .mini-split        a side column (.split-side: a list) beside the main one (.split-main); in a
                          container under 760px one at a time, by data-view="side" | "main" (the
                          component's :host is the container: container-type: inline-size);
                          .split-back: a way back to the side, shown only then
            .mini-split-end    the side column (.split-side: search, filters) at the end, beside the main one
                          (.split-main); in a container under 760px both show, the side above (write
                          the side first)
   Surfaces .mini-card (16px inside; .flush: none, for .mini-card-head + .mini-card-body or a .mini-list) · .mini-list (rows
            with a line between)
   Controls .mini-btn (.primary .ghost .danger .sm) · .mini-tool (an icon button) · .mini-linkbtn · .mini-hit (a small
            control's tap area made --mini-hit wide, drawn as it is) · .mini-field (input,
            select, textarea; .sm) · label.mini-label (a label above its field) · fieldset.mini-group > legend.mini-label
            (checkboxes or radios under one label) · native selects share select.css's inset indicator
            (keyboard/picker behavior stays native) · input.mini-switch (a checkbox drawn as an on/off switch)
            · .mini-check3 (to do, doing, done: check.ts draws it)
            · .mini-seg (buttons, one pressed) · .mini-btn-group (buttons
            joined into one: a split button) · .mini-input-group (.mini-input-group-text + .mini-field/.mini-btn joined;
            .clear-field: a square button that empties a date or time field, with clearDateField in kit.ts)
            · .mini-btn[aria-pressed=true] for toggle buttons · .mini-btn.danger.armed (a delete waiting for a
            second press to confirm)
            · .mini-stats > .mini-stat (.mini-stat-label, .mini-stat-value; .ok .bad): figures side by side, as tiles
            · .mini-meter > span (each a part, its width a share; .soft .bad): a bar of parts of a whole
            · .mini-badge (.ok .warn .bad .accent) · .mini-menu (a popover menu of .item; placeMenu in kit.ts
            opens it at its button) · .mini-swatches (colors to pick from: buttons, .none, label.custom; the
            colors: paletteSwatches() in palette.ts)
   Messages .mini-empty · .mini-hint · .mini-err
   Prose    .mini-prose: formatted text as a Markdown renderer writes it (headings, lists, quotes, code
            blocks, tables, links, MathML); .md-image (a picture linking to itself; .held: not loaded,
            shown as a card with its alt text and site). Right-to-left blocks use --mini-font-rtl when set
   Text     .mini-lead · .mini-text-xs .mini-text-sm .mini-text-lg .mini-text-muted .mini-fw-normal .mini-fw-semibold
            .mini-text-center .mini-text-end .mini-truncate .mini-nowrap
   Other    .mini-d-none .mini-d-block .mini-d-flex .mini-d-grid .mini-flex-1 .mini-flex-wrap .mini-align-items-center
            .mini-justify-content-between .mini-justify-content-end .mini-w-100 .mini-min-w-0 .mini-icon (16px; .mini-icon-lg 20px)

   Touch screens (pointer: coarse) get bigger controls: --mini-control-h 44px, -sm 36px, .mini-tool 40px, tap areas
   (.mini-hit, .mini-check3) 44px, menu items and segments as tall as a button, and fields at 16px so iOS doesn't zoom in.
*/

/* Keep the native select interaction, with a consistently inset Lucide indicator. Its color follows
   the theme through the --mini-select-chevron token (tokens.css: light and dark); without the tokens
   (a page with its own palette) the shared SVG beside this stylesheet, in a system color. */
select:not([multiple]):not([size]),
select.mini-field:not([multiple]):not([size]) {
  appearance: none;
  padding-inline-end: calc(var(--mini-space-3, 16px) * 2);
  background-image: var(--mini-select-chevron, url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20class%3D%22icon%22%20viewBox%3D%220%200%2024%2024%22%20width%3D%221em%22%20height%3D%221em%22%20fill%3D%22none%22%20stroke%3D%22GrayText%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20style%3D%22stroke-width%3Avar(--mini-icon-stroke%2C1.75)%22%20aria-hidden%3D%22true%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E"));
  background-repeat: no-repeat;
  background-size: var(--mini-space-3, 16px);
  background-position: right var(--mini-space-2, 8px) center;
}

select:not([multiple]):not([size]):dir(rtl) {
  background-position: left var(--mini-space-2, 8px) center;
}

@media (forced-colors: active) {
  select:not([multiple]):not([size]),
  select.mini-field:not([multiple]):not([size]) {
    appearance: auto;
    background-image: none;
  }
}
/* Native fields and optional buttons joined to a label/icon, without losing native select behavior. */
.mini-input-group {
  display: inline-flex;
  align-items: stretch;
  min-width: 0;
  max-width: 100%;
}
.mini-input-group > .mini-field {
  flex: 1;
  min-width: 0;
  width: auto;
}
.mini-input-group > .clear-field {
  flex: none;
  width: var(--mini-control-h);
  padding-inline: 0;
}
.mini-input-group-text {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding-inline: var(--mini-space-2);
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius-sm);
  background: var(--mini-surface-muted);
  color: var(--mini-text-muted);
}
.mini-input-group > :not(:first-child) {
  margin-inline-start: -1px;
  border-start-start-radius: 0;
  border-end-start-radius: 0;
}
.mini-input-group > :not(:last-child) {
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}
.mini-input-group > :focus-visible {
  position: relative;
  z-index: 1;
}

/* buttons joined into one (a split button: [Save | ▾]) */
.mini-btn-group {
  display: inline-flex;
}
.mini-btn-group > .mini-btn:not(:first-child) {
  margin-inline-start: -1px;
  border-start-start-radius: 0;
  border-end-start-radius: 0;
}
.mini-btn-group > .mini-btn:not(:last-child) {
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}
/* The three-state checkbox (check.ts), apart from the kit so a component that draws one can take just this
   (check3Css in check.ts); the kit imports it. */

/* .mini-check3 (check.ts): a checkbox with three states, a button with role="checkbox": empty (to do), a
   dash (aria-checked="mixed": doing), a check ("true": done). .pie: a parent's share done (--mini-pie, 0 to
   1). An app may color it (--mini-check-line, --mini-check-bg, --mini-check-doing, --mini-check-done, --mini-check-mark-color,
   --mini-check-hover), size it (--mini-check-size) and style its border (--mini-check-border-style: dashed, say, for a state of
   its own). */
:where(.mini-check3) {
  position: relative;
}

.mini-check3 {
  flex: none;
  display: inline-grid;
  place-items: center;
  width: var(--mini-check-size, 18px);
  height: var(--mini-check-size, 18px);
  margin: 0;
  padding: 0;
  border: 1.6px var(--mini-check-border-style, solid) var(--mini-check-line, var(--mini-text-muted));
  border-radius: 5px;
  background: var(--mini-check-bg, var(--mini-surface));
  color: var(--mini-check-mark-color, var(--mini-accent-text));
  vertical-align: middle;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.mini-check3:hover {
  border-color: var(--mini-check-hover, var(--mini-text));
}

.mini-check3:focus-visible {
  outline: 2px solid var(--mini-accent);
  outline-offset: 2px;
}

.mini-check3:disabled {
  opacity: 0.5;
  cursor: default;
}

.mini-check3[aria-checked="true"] {
  border-color: var(--mini-check-done, var(--mini-accent));
  background: var(--mini-check-done, var(--mini-accent));
}

.mini-check3[aria-checked="mixed"] {
  border-color: var(--mini-check-doing, var(--mini-accent));
  background: var(--mini-check-doing, var(--mini-accent));
}

.mini-check3::after {
  content: "";
}

.mini-check3[aria-checked="true"]::after {
  width: 72%;
  height: 72%;
  background: currentColor;
  -webkit-mask: var(--mini-check-mark) center / contain no-repeat;
  mask: var(--mini-check-mark) center / contain no-repeat;
}

.mini-check3[aria-checked="mixed"]::after {
  width: 56%;
  height: 2px;
  border-radius: 1px;
  background: currentColor;
}

.mini-check3.pie {
  border-radius: 50%;
  background: conic-gradient(
    var(--mini-check-done, var(--mini-accent)) calc(var(--mini-pie, 0) * 1turn),
    var(--mini-check-bg, var(--mini-surface)) 0
  );
}

/* its tap area: at least --mini-hit across (44px on a touch screen), drawn as it is (as .mini-hit in the kit) */
.mini-check3::before {
  content: "";
  position: absolute;
  inset: min(0px, (100% - var(--mini-hit)) / 2);
}

/* ---------- base ---------- */

/* A component's host in a shadow root; the page's root when the kit is a page stylesheet (light DOM). */
:host,
:root {
  display: block;
  color: var(--mini-text);
  font: var(--mini-weight-normal) var(--mini-text-md) / 1.5 var(--mini-font-ui);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

[hidden] {
  /* biome-ignore lint/complexity/noImportantStyles: the hidden attribute must win over any class's display */
  display: none !important;
}

a {
  text-underline-offset: var(--mini-link-underline-offset, 0.25em);
}

button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
}

:focus-visible {
  outline: 2px solid var(--mini-accent);
  outline-offset: 2px;
}

h1,
h2,
h3,
h4 {
  margin: 0;
  line-height: 1.25;
  letter-spacing: -0.01em;
}

h1 {
  font-size: var(--mini-text-2xl);
  font-weight: var(--mini-weight-bold);
}

h2 {
  font-size: var(--mini-text-xl);
  font-weight: var(--mini-weight-semibold);
}

h3 {
  font-size: var(--mini-text-lg);
  font-weight: var(--mini-weight-semibold);
}

h4 {
  font-size: var(--mini-text-md);
  font-weight: var(--mini-weight-semibold);
}

p {
  margin: 0 0 var(--mini-space-2);
}

/* a page's opening line, under its title */
.mini-lead {
  margin: var(--mini-space-1) 0 0;
  max-width: 60ch;
  color: var(--mini-text-muted);
  font-size: var(--mini-text-lg);
}

.mini-icon {
  width: 16px;
  height: 16px;
  flex: none;
}

.mini-icon-lg {
  width: 20px;
  height: 20px;
}

/* ---------- layout ---------- */

.mini-page {
  width: 100%;
  /* The app's shell owns the width cap (--mini-page-width); this is only edge spacing. */
  padding: var(--mini-space-4) var(--mini-gutter) var(--mini-space-5);
}

.mini-page-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mini-space-2) var(--mini-space-3);
  margin-bottom: var(--mini-space-3);
}

.mini-page-head h1 {
  flex: 1;
  min-width: 0;
}

.mini-vstack {
  display: flex;
  flex-direction: column;
  gap: var(--mini-space-3);
}

.mini-hstack {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mini-space-2);
}

.mini-spacer {
  flex: 1;
}

.mini-cols,
.mini-cols-2,
.mini-cols-3 {
  display: grid;
  gap: var(--mini-space-3);
  align-items: start;
}

.mini-cols {
  grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--mini-col-min, 260px)), 1fr));
}

.mini-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--mini-space-4);
  align-items: start;
}

.mini-split > * {
  min-width: 0;
}

@container (min-width: 760px) {
  .mini-split {
    grid-template-columns: var(--mini-side-width) minmax(0, 1fr);
  }

  .mini-split .split-back {
    display: none;
  }
}

@container (max-width: 759px) {
  .mini-split[data-view="side"] > .split-main,
  .mini-split[data-view="main"] > .split-side {
    display: none;
  }
}

.mini-split-end {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--mini-space-4);
  align-items: start;
}

.mini-split-end > * {
  min-width: 0;
}

@container (min-width: 760px) {
  .mini-split-end {
    grid-template-columns: minmax(0, 1fr) var(--mini-side-width);
  }

  .mini-split-end > .split-side {
    grid-column: 2;
    grid-row: 1;
  }

  .mini-split-end > .split-main {
    grid-column: 1;
    grid-row: 1;
  }
}

@media (min-width: 640px) {
  .mini-cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .mini-cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* ---------- surfaces ---------- */

.mini-card {
  padding: var(--mini-space-3);
  background: var(--mini-surface);
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius);
  box-shadow: var(--mini-shadow);
}

.mini-card.flush {
  padding: 0;
  overflow: hidden;
}

.mini-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mini-space-2);
  padding: 12px var(--mini-space-3);
  border-bottom: 1px solid var(--mini-border);
}

.mini-card-head h2,
.mini-card-head h3 {
  flex: 1;
  min-width: 0;
  font-size: var(--mini-text-md);
  font-weight: var(--mini-weight-semibold);
}

.mini-card-body {
  padding: var(--mini-space-3);
}

.mini-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.mini-list > * {
  padding: 12px 0;
  border-bottom: 1px solid var(--mini-border);
}

.mini-list > :last-child {
  border-bottom: 0;
}

/* a list in a card (or a card that is a list): its rows keep the card's inner space */
.mini-card.flush > .mini-list > *,
.mini-card.flush.mini-list > * {
  padding-inline: var(--mini-space-3);
}

/* ---------- controls ---------- */

.mini-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: var(--mini-control-h);
  padding: 0 12px;
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius-sm);
  background: var(--mini-surface);
  color: var(--mini-text);
  font-size: var(--mini-text-base);
  font-weight: var(--mini-weight-medium);
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
}

.mini-btn:hover {
  border-color: var(--mini-accent);
  color: var(--mini-accent);
}

.mini-btn.primary {
  border-color: var(--mini-accent);
  background: var(--mini-accent);
  color: var(--mini-accent-text);
  font-weight: var(--mini-weight-semibold);
}

.mini-btn.primary:hover {
  filter: brightness(1.08);
  color: var(--mini-accent-text);
}

.mini-btn.ghost {
  border-color: transparent;
  background: transparent;
}

.mini-btn.ghost:hover {
  background: var(--mini-surface-muted);
  color: var(--mini-text);
}

.mini-btn.danger {
  color: var(--mini-danger);
}

.mini-btn.danger:hover,
.mini-btn.danger.armed {
  border-color: var(--mini-danger);
  color: var(--mini-danger);
}

.mini-btn.danger.armed {
  background: var(--mini-danger-soft);
}

.mini-btn.sm {
  min-height: var(--mini-control-h-sm);
  padding: 0 9px;
  font-size: var(--mini-text-sm);
}

.mini-btn[popovertarget] {
  padding-inline-end: var(--mini-space-3);
}

.mini-btn:disabled,
.mini-btn[aria-disabled="true"] {
  opacity: 0.5;
  cursor: default;
  filter: none;
  border-color: var(--mini-border);
  color: inherit;
}

.mini-btn.primary:disabled {
  border-color: var(--mini-accent);
  color: var(--mini-accent-text);
}

.mini-btn[aria-pressed="true"] {
  background: var(--mini-accent-soft);
  border-color: var(--mini-accent-line);
  color: var(--mini-accent);
}

.mini-tool {
  display: inline-grid;
  place-items: center;
  width: var(--mini-tool-size);
  height: var(--mini-tool-size);
  padding: 0;
  border: 1px solid transparent;
  border-radius: 7px;
  background: none;
  color: var(--mini-text-muted);
  cursor: pointer;
}

.mini-tool:hover {
  background: var(--mini-surface-muted);
  color: var(--mini-text);
}

.mini-tool[aria-pressed="true"] {
  background: var(--mini-accent-soft);
  color: var(--mini-accent);
}

.mini-tool:disabled {
  opacity: 0.35;
  background: none;
  cursor: default;
}

.mini-linkbtn {
  /* an icon and its words side by side; the space between isn't underlined (a link's isn't either
     until hovered, like a button's) */
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--mini-accent);
  font-weight: var(--mini-weight-semibold);
  text-decoration: none;
  cursor: pointer;
}

.mini-linkbtn:hover {
  text-decoration: underline;
  text-underline-offset: var(--mini-link-underline-offset, 0.25em);
}

/* A small control (a checkbox, a little icon) that taps as at least --mini-hit across (24px; 44px on a touch screen)
   but is drawn as it is: an invisible ::before reaches out around it. It takes the element's ::before, and a parent's
   overflow: hidden cuts it short. .mini-check3 has it already (check.css). */
:where(.mini-hit) {
  position: relative;
}

.mini-hit::before {
  content: "";
  position: absolute;
  inset: min(0px, (100% - var(--mini-hit)) / 2);
}

.mini-field {
  display: block;
  width: 100%;
  min-height: var(--mini-control-h);
  padding: 6px 10px;
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius-sm);
  background: var(--mini-surface);
  color: var(--mini-text);
  font-size: var(--mini-text-md);
}

.mini-field:focus {
  border-color: var(--mini-accent);
  outline: none;
  box-shadow: 0 0 0 3px var(--mini-accent-soft);
}

.mini-field::placeholder {
  color: var(--mini-text-muted);
  opacity: 0.8;
}

textarea.mini-field {
  min-height: 80px;
  resize: vertical;
}

.mini-field.sm {
  min-height: var(--mini-control-h-sm);
  padding: 3px 8px;
  font-size: var(--mini-text-sm);
}

label.mini-label {
  display: grid;
  gap: 6px;
  color: var(--mini-text-muted);
  font-size: var(--mini-text-sm);
  font-weight: var(--mini-weight-semibold);
}

label.mini-label > .mini-field {
  font-weight: var(--mini-weight-normal);
}

/* a group of controls under one label (checkboxes, radios): fieldset.mini-group > legend.mini-label */
fieldset.mini-group {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

legend.mini-label {
  margin-bottom: 6px;
  padding: 0;
  color: var(--mini-text-muted);
  font-size: var(--mini-text-sm);
  font-weight: var(--mini-weight-semibold);
}

input[type="checkbox"],
input[type="radio"] {
  accent-color: var(--mini-accent);
}

/* <input type="checkbox" class="switch">: on/off, for a setting that applies at once */
input.mini-switch {
  position: relative;
  flex: none;
  width: 42px;
  height: 25px;
  margin: 0;
  border-radius: var(--mini-radius-pill);
  background: var(--mini-border);
  cursor: pointer;
  appearance: none;
  transition: background 0.15s;
  vertical-align: middle; /* beside its label's text, centred on it (not sat on its baseline) */
}

input.mini-switch::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  background: var(--mini-surface);
  box-shadow: var(--mini-shadow);
  transition: transform 0.15s;
}

input.mini-switch:checked {
  background: var(--mini-accent);
}

input.mini-switch:checked::after {
  transform: translateX(17px);
}

input.mini-switch:focus-visible {
  outline: 2px solid var(--mini-accent);
  outline-offset: 2px;
}

.mini-seg {
  display: inline-flex;
  overflow: hidden;
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius-sm);
  background: var(--mini-surface);
}

.mini-seg > button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border: 0;
  background: none;
  color: var(--mini-text-muted);
  font-size: var(--mini-text-base);
  cursor: pointer;
}

.mini-seg > button + button {
  border-left: 1px solid var(--mini-border);
}

.mini-seg > button:hover {
  color: var(--mini-text);
}

.mini-seg > button[aria-pressed="true"] {
  background: var(--mini-accent-soft);
  color: var(--mini-text);
  font-weight: var(--mini-weight-semibold);
}

/* figures side by side, as tiles (a label over a value) */
.mini-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(calc(var(--mini-space-5) * 2.5), 1fr));
  gap: var(--mini-space-2);
}

.mini-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: var(--mini-space-2) var(--mini-space-3);
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius);
  background: var(--mini-surface);
}

.mini-stat-label {
  color: var(--mini-text-muted);
  font-size: var(--mini-text-xs);
  font-weight: var(--mini-weight-semibold);
}

.mini-stat-value {
  font-size: var(--mini-text-lg);
  font-weight: var(--mini-weight-semibold);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.mini-stat.ok .mini-stat-value {
  color: var(--mini-ok);
}

.mini-stat.bad .mini-stat-value {
  color: var(--mini-danger);
}

/* a bar of parts of a whole: each span a part, its width (inline) its share */
.mini-meter {
  display: flex;
  height: var(--mini-space-2);
  overflow: hidden;
  border-radius: var(--mini-radius-pill);
  background: var(--mini-surface-muted);
}

.mini-meter > span {
  flex: none;
  background: var(--mini-accent);
}

.mini-meter > span.soft {
  background: var(--mini-accent-line);
}

.mini-meter > span.bad {
  background: var(--mini-danger);
}

.mini-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius-pill);
  color: var(--mini-text-muted);
  font-size: var(--mini-text-xs);
  font-weight: var(--mini-weight-semibold);
  line-height: 1.6;
  white-space: nowrap;
}

.mini-badge .mini-icon {
  width: 13px;
  height: 13px;
}

.mini-badge.ok,
.mini-badge.warn,
.mini-badge.bad,
.mini-badge.accent {
  border-color: transparent;
}

.mini-badge.ok {
  background: var(--mini-ok-soft);
  color: var(--mini-ok);
}

.mini-badge.warn {
  background: var(--mini-warn-soft);
  color: var(--mini-warn);
}

.mini-badge.bad {
  background: var(--mini-danger-soft);
  color: var(--mini-danger);
}

.mini-badge.accent {
  background: var(--mini-accent-soft);
  color: var(--mini-accent);
}

/* a popover menu: <div class="menu" popover> with .item buttons or links (placed by its owner) */
.mini-menu {
  position: fixed;
  inset: auto;
  min-width: 200px;
  margin: 0;
  padding: 6px;
  border: 1px solid var(--mini-border);
  border-radius: 10px;
  background: var(--mini-surface);
  color: var(--mini-text);
  box-shadow: var(--mini-shadow-pop);
}

.mini-menu .item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 7px 10px;
  border: 0;
  border-radius: 7px;
  background: none;
  color: inherit;
  font-size: var(--mini-text-base);
  text-align: start;
  text-decoration: none;
  cursor: pointer;
}

.mini-menu .item:hover,
.mini-menu .item:focus-visible {
  background: var(--mini-accent-faint);
}

.mini-menu .item .mini-icon {
  color: var(--mini-text-muted);
}

.mini-menu .item[disabled] {
  background: none;
  color: var(--mini-text-muted);
  cursor: default;
}

.mini-menu hr {
  margin: 5px 4px;
  border: 0;
  border-top: 1px solid var(--mini-border);
}

/* Color swatches: a row of colors to pick one from. Each is a button (its color as its background; aria-pressed: the
   one chosen; .none: no color); label.custom holds an <input type="color"> for any other (.on: the color is its). */
.mini-swatches {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mini-space-2);
}

.mini-swatches > button,
.mini-swatches > .custom {
  position: relative;
  width: var(--mini-control-h-sm);
  height: var(--mini-control-h-sm);
  padding: 0;
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius-pill);
  background: var(--mini-surface);
  cursor: pointer;
}

.mini-swatches > .none {
  background:
    linear-gradient(135deg, transparent 45%, var(--mini-danger) 45% 55%, transparent 55%), var(--mini-surface);
}

.mini-swatches > [aria-pressed="true"],
.mini-swatches > .custom.on {
  outline: 2px solid var(--mini-text);
  outline-offset: 2px;
}

.mini-swatches > .custom {
  overflow: hidden;
  background: conic-gradient(#e5484d, #f5b301, #30a46c, #0090ff, #8e4ec6, #e5484d);
}

.mini-swatches > .custom input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

/* Touch screens: fields at 16px (iOS zooms in on a smaller one); segments and menu items as tall as a button. */
@media (pointer: coarse) {
  .mini-field,
  .mini-field.sm {
    font-size: var(--mini-text-input);
  }

  .mini-seg > button {
    min-height: calc(var(--mini-control-h) - 2px);
  }

  .mini-menu .item {
    min-height: var(--mini-control-h);
  }
}

/* ---------- messages ---------- */

.mini-empty {
  padding: var(--mini-space-4) 0;
  color: var(--mini-text-muted);
}

.mini-hint {
  margin: 0;
  color: var(--mini-text-muted);
  font-size: var(--mini-text-sm);
}

.mini-err {
  color: var(--mini-danger);
}

/* ---------- prose (formatted text, as a Markdown renderer writes it) ---------- */

.mini-prose {
  overflow-wrap: anywhere;
}

/* Text blocks may carry dir=auto, so right-to-left and left-to-right paragraphs can share a document. A
   right-to-left font comes from --mini-font-rtl when an app sets one. Code fonts and inline Latin names stay. */
.mini-prose :is(p, li, h2, h3, h4, th, td):dir(rtl) {
  font-family: var(--mini-font-rtl, inherit);
  line-height: 1.9;
}

.mini-prose :is(ul, ol):has(> li:first-child:dir(rtl)),
.mini-prose blockquote:has(> :first-child:dir(rtl)) {
  direction: rtl;
}

.mini-prose > :first-child {
  margin-top: 0;
}

.mini-prose > :last-child {
  margin-bottom: 0;
}

.mini-prose p,
.mini-prose ul,
.mini-prose ol,
.mini-prose pre,
.mini-prose table,
.mini-prose blockquote {
  margin: 0 0 var(--mini-space-3);
}

/* images (a.md-image around an img): drawn, each linking to itself; or held as a card (its alt text and site) */
.mini-prose .md-image {
  display: inline-block;
  max-width: 100%;
}

.mini-prose .md-image img {
  display: block;
  max-width: 100%;
  max-height: 480px;
  border-radius: var(--mini-radius-sm);
}

.mini-prose .md-image.held {
  display: inline-flex;
  align-items: baseline;
  gap: var(--mini-space-2);
  padding: var(--mini-space-1) var(--mini-space-2);
  border: 1px dashed var(--mini-border);
  border-radius: var(--mini-radius-sm);
  color: inherit;
  font-size: var(--mini-text-sm);
  text-decoration: none;
}

.mini-prose .md-image.held small {
  color: var(--mini-text-muted);
  font-size: var(--mini-text-xs);
}

.mini-prose h2,
.mini-prose h3,
.mini-prose h4 {
  margin: var(--mini-space-4) 0 var(--mini-space-2);
  font-size: var(--mini-text-lg);
}

.mini-prose h4 {
  font-size: var(--mini-text-md);
}

.mini-prose ul,
.mini-prose ol {
  padding-inline-start: 1.4em;
}

.mini-prose li {
  margin: var(--mini-space-1) 0;
}

.mini-prose li > ul,
.mini-prose li > ol {
  margin: var(--mini-space-1) 0 0;
}

.mini-prose a {
  color: var(--mini-accent);
}

.mini-prose code {
  padding: 0 4px;
  border-radius: var(--mini-radius-sm);
  background: var(--mini-surface-muted);
  font: 0.9em var(--mini-font-mono);
}

.mini-prose pre {
  overflow-x: auto;
  padding: var(--mini-space-2) var(--mini-space-3);
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius);
  background: var(--mini-surface-muted);
}

.mini-prose pre code {
  padding: 0;
  background: none;
  font-size: var(--mini-text-sm);
}

.mini-prose blockquote {
  padding-inline-start: var(--mini-space-3);
  border-inline-start: 3px solid var(--mini-border);
  color: var(--mini-text-muted);
}

.mini-prose table {
  display: block;
  overflow-x: auto;
  border-collapse: collapse;
  font-size: var(--mini-text-sm);
}

.mini-prose th,
.mini-prose td {
  padding: var(--mini-space-1) var(--mini-space-2);
  border: 1px solid var(--mini-border);
  text-align: start;
}

.mini-prose th {
  background: var(--mini-surface-muted);
}

.mini-prose math {
  font-size: 1.1em;
}

.mini-prose math[display="block"] {
  margin: var(--mini-space-3) 0;
  overflow-x: auto;
  font-size: 1.25em;
}

.mini-prose hr {
  margin: var(--mini-space-4) 0;
  border: 0;
  border-top: 1px solid var(--mini-border);
}

/* ---------- text ---------- */

.mini-text-xs {
  font-size: var(--mini-text-xs);
}

.mini-text-sm {
  font-size: var(--mini-text-sm);
}

.mini-text-lg {
  font-size: var(--mini-text-lg);
}

.mini-text-muted {
  color: var(--mini-text-muted);
}

.mini-fw-normal {
  font-weight: var(--mini-weight-normal);
}

.mini-fw-semibold {
  font-weight: var(--mini-weight-semibold);
}

.mini-text-center {
  text-align: center;
}

.mini-text-end {
  text-align: end;
}

.mini-truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-nowrap {
  white-space: nowrap;
}

/* ---------- display and flex ---------- */

.mini-d-none {
  display: none;
}

.mini-d-block {
  display: block;
}

.mini-d-flex {
  display: flex;
}

.mini-d-grid {
  display: grid;
}

.mini-flex-1 {
  flex: 1;
}

.mini-flex-wrap {
  flex-wrap: wrap;
}

.mini-align-items-center {
  align-items: center;
}

.mini-justify-content-between {
  justify-content: space-between;
}

.mini-justify-content-end {
  justify-content: flex-end;
}

.mini-w-100 {
  width: 100%;
}

.mini-min-w-0 {
  min-width: 0;
}

/* ---------- spacing (Bootstrap's names and scale) ---------- */

.mini-m-0 {
  margin: 0;
}
.mini-mt-0 {
  margin-top: 0;
}
.mini-mt-1 {
  margin-top: var(--mini-space-1);
}
.mini-mt-2 {
  margin-top: var(--mini-space-2);
}
.mini-mt-3 {
  margin-top: var(--mini-space-3);
}
.mini-mt-4 {
  margin-top: var(--mini-space-4);
}
.mini-mt-5 {
  margin-top: var(--mini-space-5);
}
.mini-mb-0 {
  margin-bottom: 0;
}
.mini-mb-1 {
  margin-bottom: var(--mini-space-1);
}
.mini-mb-2 {
  margin-bottom: var(--mini-space-2);
}
.mini-mb-3 {
  margin-bottom: var(--mini-space-3);
}
.mini-mb-4 {
  margin-bottom: var(--mini-space-4);
}
.mini-mb-5 {
  margin-bottom: var(--mini-space-5);
}
.mini-my-0 {
  margin-block: 0;
}
.mini-my-1 {
  margin-block: var(--mini-space-1);
}
.mini-my-2 {
  margin-block: var(--mini-space-2);
}
.mini-my-3 {
  margin-block: var(--mini-space-3);
}
.mini-my-4 {
  margin-block: var(--mini-space-4);
}
.mini-my-5 {
  margin-block: var(--mini-space-5);
}
.mini-ms-0 {
  margin-inline-start: 0;
}
.mini-ms-1 {
  margin-inline-start: var(--mini-space-1);
}
.mini-ms-2 {
  margin-inline-start: var(--mini-space-2);
}
.mini-ms-3 {
  margin-inline-start: var(--mini-space-3);
}
.mini-ms-auto {
  margin-inline-start: auto;
}
.mini-me-0 {
  margin-inline-end: 0;
}
.mini-me-1 {
  margin-inline-end: var(--mini-space-1);
}
.mini-me-2 {
  margin-inline-end: var(--mini-space-2);
}
.mini-me-3 {
  margin-inline-end: var(--mini-space-3);
}
.mini-me-auto {
  margin-inline-end: auto;
}
.mini-mx-auto {
  margin-inline: auto;
}
.mini-p-0 {
  padding: 0;
}
.mini-p-1 {
  padding: var(--mini-space-1);
}
.mini-p-2 {
  padding: var(--mini-space-2);
}
.mini-p-3 {
  padding: var(--mini-space-3);
}
.mini-p-4 {
  padding: var(--mini-space-4);
}
.mini-px-0 {
  padding-inline: 0;
}
.mini-px-1 {
  padding-inline: var(--mini-space-1);
}
.mini-px-2 {
  padding-inline: var(--mini-space-2);
}
.mini-px-3 {
  padding-inline: var(--mini-space-3);
}
.mini-px-4 {
  padding-inline: var(--mini-space-4);
}
.mini-py-0 {
  padding-block: 0;
}
.mini-py-1 {
  padding-block: var(--mini-space-1);
}
.mini-py-2 {
  padding-block: var(--mini-space-2);
}
.mini-py-3 {
  padding-block: var(--mini-space-3);
}
.mini-py-4 {
  padding-block: var(--mini-space-4);
}
.mini-gap-0 {
  gap: 0;
}
.mini-gap-1 {
  gap: var(--mini-space-1);
}
.mini-gap-2 {
  gap: var(--mini-space-2);
}
.mini-gap-3 {
  gap: var(--mini-space-3);
}
.mini-gap-4 {
  gap: var(--mini-space-4);
}
.mini-gap-5 {
  gap: var(--mini-space-5);
}
`

/** css/check.css: the three-state checkbox alone. */
export const checkCss: string = `/* The three-state checkbox (check.ts), apart from the kit so a component that draws one can take just this
   (check3Css in check.ts); the kit imports it. */

/* .mini-check3 (check.ts): a checkbox with three states, a button with role="checkbox": empty (to do), a
   dash (aria-checked="mixed": doing), a check ("true": done). .pie: a parent's share done (--mini-pie, 0 to
   1). An app may color it (--mini-check-line, --mini-check-bg, --mini-check-doing, --mini-check-done, --mini-check-mark-color,
   --mini-check-hover), size it (--mini-check-size) and style its border (--mini-check-border-style: dashed, say, for a state of
   its own). */
:where(.mini-check3) {
  position: relative;
}

.mini-check3 {
  flex: none;
  display: inline-grid;
  place-items: center;
  width: var(--mini-check-size, 18px);
  height: var(--mini-check-size, 18px);
  margin: 0;
  padding: 0;
  border: 1.6px var(--mini-check-border-style, solid) var(--mini-check-line, var(--mini-text-muted));
  border-radius: 5px;
  background: var(--mini-check-bg, var(--mini-surface));
  color: var(--mini-check-mark-color, var(--mini-accent-text));
  vertical-align: middle;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.mini-check3:hover {
  border-color: var(--mini-check-hover, var(--mini-text));
}

.mini-check3:focus-visible {
  outline: 2px solid var(--mini-accent);
  outline-offset: 2px;
}

.mini-check3:disabled {
  opacity: 0.5;
  cursor: default;
}

.mini-check3[aria-checked="true"] {
  border-color: var(--mini-check-done, var(--mini-accent));
  background: var(--mini-check-done, var(--mini-accent));
}

.mini-check3[aria-checked="mixed"] {
  border-color: var(--mini-check-doing, var(--mini-accent));
  background: var(--mini-check-doing, var(--mini-accent));
}

.mini-check3::after {
  content: "";
}

.mini-check3[aria-checked="true"]::after {
  width: 72%;
  height: 72%;
  background: currentColor;
  -webkit-mask: var(--mini-check-mark) center / contain no-repeat;
  mask: var(--mini-check-mark) center / contain no-repeat;
}

.mini-check3[aria-checked="mixed"]::after {
  width: 56%;
  height: 2px;
  border-radius: 1px;
  background: currentColor;
}

.mini-check3.pie {
  border-radius: 50%;
  background: conic-gradient(
    var(--mini-check-done, var(--mini-accent)) calc(var(--mini-pie, 0) * 1turn),
    var(--mini-check-bg, var(--mini-surface)) 0
  );
}

/* its tap area: at least --mini-hit across (44px on a touch screen), drawn as it is (as .mini-hit in the kit) */
.mini-check3::before {
  content: "";
  position: absolute;
  inset: min(0px, (100% - var(--mini-hit)) / 2);
}
`
