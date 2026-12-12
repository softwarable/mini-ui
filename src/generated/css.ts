// Written by scripts/css.ts (pnpm css) from the files in css/: don't edit.

/** css/kit.css, with select.css, control-groups.css and check.css in place. */
export const kitCss: string = `/* The kit: layout, spacing and the common controls, on the tokens (tokens.css). Every component adds it
   before its own styles (\`import { kit } from 'mini-css/kit'\`; static styles = kit + css\`…\`), so a
   component only styles what is its own. Names follow Bootstrap where it has one.
   Light DOM (components that render into the page): load tokens.css, base.css and kit.css as page
   stylesheets instead; the same classes apply. A .split or .split-end needs a size container around it
   (container-type: inline-size): a component's :host, or the element that holds it.

   Spacing  Bootstrap's scale: 0 · 1 = 4px · 2 = 8px · 3 = 16px · 4 = 24px · 5 = 48px
            margin   m-0 · mt- mb- my- 0…5 · ms- me- 0…3 and auto · mx-auto
            padding  p- px- py- 0…4
            gap      gap-0…5
   Layout   .page         a page's content: the gutters (--mini-gutter) and the space above and below; the
                          width cap (--mini-page-width) is the app shell's
            .page-head    a page's title row: h1, then its actions at the end
            .vstack       children one under another, 16px apart
            .hstack       children in a row, centered, 8px apart, wrapping
            .spacer       takes a row's free space (what follows goes to the end)
            .cols         a grid with as many columns of at least --col-min (260px) as fit
            .cols-2 .cols-3   two or three equal columns; one on a narrow screen
            .split        a side column (.split-side: a list) beside the main one (.split-main); in a
                          container under 760px one at a time, by data-view="side" | "main" (the
                          component's :host is the container: container-type: inline-size);
                          .split-back: a way back to the side, shown only then
            .split-end    the side column (.split-side: search, filters) at the end, beside the main one
                          (.split-main); in a container under 760px both show, the side above (write
                          the side first)
   Surfaces .card (16px inside; .flush: none, for .card-head + .card-body or a .list) · .list (rows
            with a line between)
   Controls .btn (.primary .ghost .danger .sm) · .tool (an icon button) · .linkbtn · .hit (a small
            control's tap area made --mini-hit wide, drawn as it is) · .field (input,
            select, textarea; .sm) · label.label (a label above its field) · fieldset.group > legend.label
            (checkboxes or radios under one label) · native selects share select.css's inset indicator
            (keyboard/picker behavior stays native) · input.switch (a checkbox drawn as an on/off switch)
            · .check3 (to do, doing, done: check.ts draws it)
            · .seg (buttons, one pressed) · .btn-group (buttons
            joined into one: a split button) · .input-group (.input-group-text + .field/.btn joined;
            .clear-field: a square button that empties a date or time field, with clearDateField in kit.ts)
            · .btn[aria-pressed=true] for toggle buttons · .btn.danger.armed (a delete waiting for a
            second press to confirm)
            · .stats > .stat (.stat-label, .stat-value; .ok .bad): figures side by side, as tiles
            · .meter > span (each a part, its width a share; .soft .bad): a bar of parts of a whole
            · .badge (.ok .warn .bad .accent) · .menu (a popover menu of .item; placeMenu in kit.ts
            opens it at its button) · .swatches (colors to pick from: buttons, .none, label.custom; the
            colors: paletteSwatches() in palette.ts)
   Messages .empty · .hint · .err
   Prose    .prose: formatted text as a Markdown renderer writes it (headings, lists, quotes, code
            blocks, tables, links, MathML); .md-image (a picture linking to itself; .held: not loaded,
            shown as a card with its alt text and site). Right-to-left blocks use --mini-font-rtl when set
   Text     .lead · .text-xs .text-sm .text-lg .text-muted .fw-normal .fw-semibold
            .text-center .text-end .truncate .nowrap
   Other    .d-none .d-block .d-flex .d-grid .flex-1 .flex-wrap .align-items-center
            .justify-content-between .justify-content-end .w-100 .min-w-0 .icon (16px; .icon-lg 20px)

   Touch screens (pointer: coarse) get bigger controls: --mini-control-h 44px, -sm 36px, .tool 40px, tap areas
   (.hit, .check3) 44px, menu items and segments as tall as a button, and fields at 16px so iOS doesn't zoom in.
*/

/* Keep the native select interaction, with a consistently inset Lucide indicator. Its color follows
   the theme through the --mini-select-chevron token (tokens.css: light and dark); without the tokens
   (a page with its own palette) the shared SVG beside this stylesheet, in a system color. */
select:not([multiple]):not([size]),
select.field:not([multiple]):not([size]) {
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
  select.field:not([multiple]):not([size]) {
    appearance: auto;
    background-image: none;
  }
}
/* Native fields and optional buttons joined to a label/icon, without losing native select behavior. */
.input-group {
  display: inline-flex;
  align-items: stretch;
  min-width: 0;
  max-width: 100%;
}
.input-group > .field {
  flex: 1;
  min-width: 0;
  width: auto;
}
.input-group > .clear-field {
  flex: none;
  width: var(--mini-control-h);
  padding-inline: 0;
}
.input-group-text {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding-inline: var(--mini-space-2);
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius-sm);
  background: var(--mini-surface-muted);
  color: var(--mini-text-muted);
}
.input-group > :not(:first-child) {
  margin-inline-start: -1px;
  border-start-start-radius: 0;
  border-end-start-radius: 0;
}
.input-group > :not(:last-child) {
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}
.input-group > :focus-visible {
  position: relative;
  z-index: 1;
}

/* buttons joined into one (a split button: [Save | ▾]) */
.btn-group {
  display: inline-flex;
}
.btn-group > .btn:not(:first-child) {
  margin-inline-start: -1px;
  border-start-start-radius: 0;
  border-end-start-radius: 0;
}
.btn-group > .btn:not(:last-child) {
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}
/* The three-state checkbox (check.ts), apart from the kit so a component that draws one can take just this
   (check3Css in check.ts); the kit imports it. */

/* .check3 (check.ts): a checkbox with three states, a button with role="checkbox": empty (to do), a
   dash (aria-checked="mixed": doing), a check ("true": done). .pie: a parent's share done (--pie, 0 to
   1). An app may color it (--check-line, --check-bg, --check-doing, --check-done, --check-mark,
   --check-hover), size it (--check-size) and style its border (--check-border-style: dashed, say, for a state of
   its own). */
:where(.check3) {
  position: relative;
}

.check3 {
  flex: none;
  display: inline-grid;
  place-items: center;
  width: var(--check-size, 18px);
  height: var(--check-size, 18px);
  margin: 0;
  padding: 0;
  border: 1.6px var(--check-border-style, solid) var(--check-line, var(--mini-text-muted));
  border-radius: 5px;
  background: var(--check-bg, var(--mini-surface));
  color: var(--check-mark, var(--mini-accent-text));
  vertical-align: middle;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.check3:hover {
  border-color: var(--check-hover, var(--mini-text));
}

.check3:focus-visible {
  outline: 2px solid var(--mini-accent);
  outline-offset: 2px;
}

.check3:disabled {
  opacity: 0.5;
  cursor: default;
}

.check3[aria-checked="true"] {
  border-color: var(--check-done, var(--mini-accent));
  background: var(--check-done, var(--mini-accent));
}

.check3[aria-checked="mixed"] {
  border-color: var(--check-doing, var(--mini-accent));
  background: var(--check-doing, var(--mini-accent));
}

.check3::after {
  content: "";
}

.check3[aria-checked="true"]::after {
  width: 72%;
  height: 72%;
  background: currentColor;
  -webkit-mask: var(--mini-check-mark) center / contain no-repeat;
  mask: var(--mini-check-mark) center / contain no-repeat;
}

.check3[aria-checked="mixed"]::after {
  width: 56%;
  height: 2px;
  border-radius: 1px;
  background: currentColor;
}

.check3.pie {
  border-radius: 50%;
  background: conic-gradient(
    var(--check-done, var(--mini-accent)) calc(var(--pie, 0) * 1turn),
    var(--check-bg, var(--mini-surface)) 0
  );
}

/* its tap area: at least --mini-hit across (44px on a touch screen), drawn as it is (as .hit in the kit) */
.check3::before {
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
.lead {
  margin: var(--mini-space-1) 0 0;
  max-width: 60ch;
  color: var(--mini-text-muted);
  font-size: var(--mini-text-lg);
}

.icon {
  width: 16px;
  height: 16px;
  flex: none;
}

.icon-lg {
  width: 20px;
  height: 20px;
}

/* ---------- layout ---------- */

.page {
  width: 100%;
  /* The app's shell owns the width cap (--mini-page-width); this is only edge spacing. */
  padding: var(--mini-space-4) var(--mini-gutter) var(--mini-space-5);
}

.page-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mini-space-2) var(--mini-space-3);
  margin-bottom: var(--mini-space-3);
}

.page-head h1 {
  flex: 1;
  min-width: 0;
}

.vstack {
  display: flex;
  flex-direction: column;
  gap: var(--mini-space-3);
}

.hstack {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mini-space-2);
}

.spacer {
  flex: 1;
}

.cols,
.cols-2,
.cols-3 {
  display: grid;
  gap: var(--mini-space-3);
  align-items: start;
}

.cols {
  grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--col-min, 260px)), 1fr));
}

.split {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--mini-space-4);
  align-items: start;
}

.split > * {
  min-width: 0;
}

@container (min-width: 760px) {
  .split {
    grid-template-columns: var(--mini-side-width) minmax(0, 1fr);
  }

  .split .split-back {
    display: none;
  }
}

@container (max-width: 759px) {
  .split[data-view="side"] > .split-main,
  .split[data-view="main"] > .split-side {
    display: none;
  }
}

.split-end {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--mini-space-4);
  align-items: start;
}

.split-end > * {
  min-width: 0;
}

@container (min-width: 760px) {
  .split-end {
    grid-template-columns: minmax(0, 1fr) var(--mini-side-width);
  }

  .split-end > .split-side {
    grid-column: 2;
    grid-row: 1;
  }

  .split-end > .split-main {
    grid-column: 1;
    grid-row: 1;
  }
}

@media (min-width: 640px) {
  .cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* ---------- surfaces ---------- */

.card {
  padding: var(--mini-space-3);
  background: var(--mini-surface);
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius);
  box-shadow: var(--mini-shadow);
}

.card.flush {
  padding: 0;
  overflow: hidden;
}

.card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mini-space-2);
  padding: 12px var(--mini-space-3);
  border-bottom: 1px solid var(--mini-border);
}

.card-head h2,
.card-head h3 {
  flex: 1;
  min-width: 0;
  font-size: var(--mini-text-md);
  font-weight: var(--mini-weight-semibold);
}

.card-body {
  padding: var(--mini-space-3);
}

.list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.list > * {
  padding: 12px 0;
  border-bottom: 1px solid var(--mini-border);
}

.list > :last-child {
  border-bottom: 0;
}

/* a list in a card (or a card that is a list): its rows keep the card's inner space */
.card.flush > .list > *,
.card.flush.list > * {
  padding-inline: var(--mini-space-3);
}

/* ---------- controls ---------- */

.btn {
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

.btn:hover {
  border-color: var(--mini-accent);
  color: var(--mini-accent);
}

.btn.primary {
  border-color: var(--mini-accent);
  background: var(--mini-accent);
  color: var(--mini-accent-text);
  font-weight: var(--mini-weight-semibold);
}

.btn.primary:hover {
  filter: brightness(1.08);
  color: var(--mini-accent-text);
}

.btn.ghost {
  border-color: transparent;
  background: transparent;
}

.btn.ghost:hover {
  background: var(--mini-surface-muted);
  color: var(--mini-text);
}

.btn.danger {
  color: var(--mini-danger);
}

.btn.danger:hover,
.btn.danger.armed {
  border-color: var(--mini-danger);
  color: var(--mini-danger);
}

.btn.danger.armed {
  background: var(--mini-danger-soft);
}

.btn.sm {
  min-height: var(--mini-control-h-sm);
  padding: 0 9px;
  font-size: var(--mini-text-sm);
}

.btn[popovertarget] {
  padding-inline-end: var(--mini-space-3);
}

.btn:disabled,
.btn[aria-disabled="true"] {
  opacity: 0.5;
  cursor: default;
  filter: none;
  border-color: var(--mini-border);
  color: inherit;
}

.btn.primary:disabled {
  border-color: var(--mini-accent);
  color: var(--mini-accent-text);
}

.btn[aria-pressed="true"] {
  background: var(--mini-accent-soft);
  border-color: var(--mini-accent-line);
  color: var(--mini-accent);
}

.tool {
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

.tool:hover {
  background: var(--mini-surface-muted);
  color: var(--mini-text);
}

.tool[aria-pressed="true"] {
  background: var(--mini-accent-soft);
  color: var(--mini-accent);
}

.tool:disabled {
  opacity: 0.35;
  background: none;
  cursor: default;
}

.linkbtn {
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

.linkbtn:hover {
  text-decoration: underline;
  text-underline-offset: var(--mini-link-underline-offset, 0.25em);
}

/* A small control (a checkbox, a little icon) that taps as at least --mini-hit across (24px; 44px on a touch screen)
   but is drawn as it is: an invisible ::before reaches out around it. It takes the element's ::before, and a parent's
   overflow: hidden cuts it short. .check3 has it already (check.css). */
:where(.hit) {
  position: relative;
}

.hit::before {
  content: "";
  position: absolute;
  inset: min(0px, (100% - var(--mini-hit)) / 2);
}

.field {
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

.field:focus {
  border-color: var(--mini-accent);
  outline: none;
  box-shadow: 0 0 0 3px var(--mini-accent-soft);
}

.field::placeholder {
  color: var(--mini-text-muted);
  opacity: 0.8;
}

textarea.field {
  min-height: 80px;
  resize: vertical;
}

.field.sm {
  min-height: var(--mini-control-h-sm);
  padding: 3px 8px;
  font-size: var(--mini-text-sm);
}

label.label {
  display: grid;
  gap: 6px;
  color: var(--mini-text-muted);
  font-size: var(--mini-text-sm);
  font-weight: var(--mini-weight-semibold);
}

label.label > .field {
  font-weight: var(--mini-weight-normal);
}

/* a group of controls under one label (checkboxes, radios): fieldset.group > legend.label */
fieldset.group {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

legend.label {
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
input.switch {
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

input.switch::after {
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

input.switch:checked {
  background: var(--mini-accent);
}

input.switch:checked::after {
  transform: translateX(17px);
}

input.switch:focus-visible {
  outline: 2px solid var(--mini-accent);
  outline-offset: 2px;
}

.seg {
  display: inline-flex;
  overflow: hidden;
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius-sm);
  background: var(--mini-surface);
}

.seg > button {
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

.seg > button + button {
  border-left: 1px solid var(--mini-border);
}

.seg > button:hover {
  color: var(--mini-text);
}

.seg > button[aria-pressed="true"] {
  background: var(--mini-accent-soft);
  color: var(--mini-text);
  font-weight: var(--mini-weight-semibold);
}

/* figures side by side, as tiles (a label over a value) */
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(calc(var(--mini-space-5) * 2.5), 1fr));
  gap: var(--mini-space-2);
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: var(--mini-space-2) var(--mini-space-3);
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius);
  background: var(--mini-surface);
}

.stat-label {
  color: var(--mini-text-muted);
  font-size: var(--mini-text-xs);
  font-weight: var(--mini-weight-semibold);
}

.stat-value {
  font-size: var(--mini-text-lg);
  font-weight: var(--mini-weight-semibold);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.stat.ok .stat-value {
  color: var(--mini-ok);
}

.stat.bad .stat-value {
  color: var(--mini-danger);
}

/* a bar of parts of a whole: each span a part, its width (inline) its share */
.meter {
  display: flex;
  height: var(--mini-space-2);
  overflow: hidden;
  border-radius: var(--mini-radius-pill);
  background: var(--mini-surface-muted);
}

.meter > span {
  flex: none;
  background: var(--mini-accent);
}

.meter > span.soft {
  background: var(--mini-accent-line);
}

.meter > span.bad {
  background: var(--mini-danger);
}

.badge {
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

.badge .icon {
  width: 13px;
  height: 13px;
}

.badge.ok,
.badge.warn,
.badge.bad,
.badge.accent {
  border-color: transparent;
}

.badge.ok {
  background: var(--mini-ok-soft);
  color: var(--mini-ok);
}

.badge.warn {
  background: var(--mini-warn-soft);
  color: var(--mini-warn);
}

.badge.bad {
  background: var(--mini-danger-soft);
  color: var(--mini-danger);
}

.badge.accent {
  background: var(--mini-accent-soft);
  color: var(--mini-accent);
}

/* a popover menu: <div class="menu" popover> with .item buttons or links (placed by its owner) */
.menu {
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

.menu .item {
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

.menu .item:hover,
.menu .item:focus-visible {
  background: var(--mini-accent-faint);
}

.menu .item .icon {
  color: var(--mini-text-muted);
}

.menu .item[disabled] {
  background: none;
  color: var(--mini-text-muted);
  cursor: default;
}

.menu hr {
  margin: 5px 4px;
  border: 0;
  border-top: 1px solid var(--mini-border);
}

/* Color swatches: a row of colors to pick one from. Each is a button (its color as its background; aria-pressed: the
   one chosen; .none: no color); label.custom holds an <input type="color"> for any other (.on: the color is its). */
.swatches {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--mini-space-2);
}

.swatches > button,
.swatches > .custom {
  position: relative;
  width: var(--mini-control-h-sm);
  height: var(--mini-control-h-sm);
  padding: 0;
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius-pill);
  background: var(--mini-surface);
  cursor: pointer;
}

.swatches > .none {
  background:
    linear-gradient(135deg, transparent 45%, var(--mini-danger) 45% 55%, transparent 55%), var(--mini-surface);
}

.swatches > [aria-pressed="true"],
.swatches > .custom.on {
  outline: 2px solid var(--mini-text);
  outline-offset: 2px;
}

.swatches > .custom {
  overflow: hidden;
  background: conic-gradient(#e5484d, #f5b301, #30a46c, #0090ff, #8e4ec6, #e5484d);
}

.swatches > .custom input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

/* Touch screens: fields at 16px (iOS zooms in on a smaller one); segments and menu items as tall as a button. */
@media (pointer: coarse) {
  .field,
  .field.sm {
    font-size: var(--mini-text-input);
  }

  .seg > button {
    min-height: calc(var(--mini-control-h) - 2px);
  }

  .menu .item {
    min-height: var(--mini-control-h);
  }
}

/* ---------- messages ---------- */

.empty {
  padding: var(--mini-space-4) 0;
  color: var(--mini-text-muted);
}

.hint {
  margin: 0;
  color: var(--mini-text-muted);
  font-size: var(--mini-text-sm);
}

.err {
  color: var(--mini-danger);
}

/* ---------- prose (formatted text, as a Markdown renderer writes it) ---------- */

.prose {
  overflow-wrap: anywhere;
}

/* Text blocks may carry dir=auto, so right-to-left and left-to-right paragraphs can share a document. A
   right-to-left font comes from --mini-font-rtl when an app sets one. Code fonts and inline Latin names stay. */
.prose :is(p, li, h2, h3, h4, th, td):dir(rtl) {
  font-family: var(--mini-font-rtl, inherit);
  line-height: 1.9;
}

.prose :is(ul, ol):has(> li:first-child:dir(rtl)),
.prose blockquote:has(> :first-child:dir(rtl)) {
  direction: rtl;
}

.prose > :first-child {
  margin-top: 0;
}

.prose > :last-child {
  margin-bottom: 0;
}

.prose p,
.prose ul,
.prose ol,
.prose pre,
.prose table,
.prose blockquote {
  margin: 0 0 var(--mini-space-3);
}

/* images (a.md-image around an img): drawn, each linking to itself; or held as a card (its alt text and site) */
.prose .md-image {
  display: inline-block;
  max-width: 100%;
}

.prose .md-image img {
  display: block;
  max-width: 100%;
  max-height: 480px;
  border-radius: var(--mini-radius-sm);
}

.prose .md-image.held {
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

.prose .md-image.held small {
  color: var(--mini-text-muted);
  font-size: var(--mini-text-xs);
}

.prose h2,
.prose h3,
.prose h4 {
  margin: var(--mini-space-4) 0 var(--mini-space-2);
  font-size: var(--mini-text-lg);
}

.prose h4 {
  font-size: var(--mini-text-md);
}

.prose ul,
.prose ol {
  padding-inline-start: 1.4em;
}

.prose li {
  margin: var(--mini-space-1) 0;
}

.prose li > ul,
.prose li > ol {
  margin: var(--mini-space-1) 0 0;
}

.prose a {
  color: var(--mini-accent);
}

.prose code {
  padding: 0 4px;
  border-radius: var(--mini-radius-sm);
  background: var(--mini-surface-muted);
  font: 0.9em var(--mini-font-mono);
}

.prose pre {
  overflow-x: auto;
  padding: var(--mini-space-2) var(--mini-space-3);
  border: 1px solid var(--mini-border);
  border-radius: var(--mini-radius);
  background: var(--mini-surface-muted);
}

.prose pre code {
  padding: 0;
  background: none;
  font-size: var(--mini-text-sm);
}

.prose blockquote {
  padding-inline-start: var(--mini-space-3);
  border-inline-start: 3px solid var(--mini-border);
  color: var(--mini-text-muted);
}

.prose table {
  display: block;
  overflow-x: auto;
  border-collapse: collapse;
  font-size: var(--mini-text-sm);
}

.prose th,
.prose td {
  padding: var(--mini-space-1) var(--mini-space-2);
  border: 1px solid var(--mini-border);
  text-align: start;
}

.prose th {
  background: var(--mini-surface-muted);
}

.prose math {
  font-size: 1.1em;
}

.prose math[display="block"] {
  margin: var(--mini-space-3) 0;
  overflow-x: auto;
  font-size: 1.25em;
}

.prose hr {
  margin: var(--mini-space-4) 0;
  border: 0;
  border-top: 1px solid var(--mini-border);
}

/* ---------- text ---------- */

.text-xs {
  font-size: var(--mini-text-xs);
}

.text-sm {
  font-size: var(--mini-text-sm);
}

.text-lg {
  font-size: var(--mini-text-lg);
}

.text-muted {
  color: var(--mini-text-muted);
}

.fw-normal {
  font-weight: var(--mini-weight-normal);
}

.fw-semibold {
  font-weight: var(--mini-weight-semibold);
}

.text-center {
  text-align: center;
}

.text-end {
  text-align: end;
}

.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nowrap {
  white-space: nowrap;
}

/* ---------- display and flex ---------- */

.d-none {
  display: none;
}

.d-block {
  display: block;
}

.d-flex {
  display: flex;
}

.d-grid {
  display: grid;
}

.flex-1 {
  flex: 1;
}

.flex-wrap {
  flex-wrap: wrap;
}

.align-items-center {
  align-items: center;
}

.justify-content-between {
  justify-content: space-between;
}

.justify-content-end {
  justify-content: flex-end;
}

.w-100 {
  width: 100%;
}

.min-w-0 {
  min-width: 0;
}

/* ---------- spacing (Bootstrap's names and scale) ---------- */

.m-0 {
  margin: 0;
}
.mt-0 {
  margin-top: 0;
}
.mt-1 {
  margin-top: var(--mini-space-1);
}
.mt-2 {
  margin-top: var(--mini-space-2);
}
.mt-3 {
  margin-top: var(--mini-space-3);
}
.mt-4 {
  margin-top: var(--mini-space-4);
}
.mt-5 {
  margin-top: var(--mini-space-5);
}
.mb-0 {
  margin-bottom: 0;
}
.mb-1 {
  margin-bottom: var(--mini-space-1);
}
.mb-2 {
  margin-bottom: var(--mini-space-2);
}
.mb-3 {
  margin-bottom: var(--mini-space-3);
}
.mb-4 {
  margin-bottom: var(--mini-space-4);
}
.mb-5 {
  margin-bottom: var(--mini-space-5);
}
.my-0 {
  margin-block: 0;
}
.my-1 {
  margin-block: var(--mini-space-1);
}
.my-2 {
  margin-block: var(--mini-space-2);
}
.my-3 {
  margin-block: var(--mini-space-3);
}
.my-4 {
  margin-block: var(--mini-space-4);
}
.my-5 {
  margin-block: var(--mini-space-5);
}
.ms-0 {
  margin-inline-start: 0;
}
.ms-1 {
  margin-inline-start: var(--mini-space-1);
}
.ms-2 {
  margin-inline-start: var(--mini-space-2);
}
.ms-3 {
  margin-inline-start: var(--mini-space-3);
}
.ms-auto {
  margin-inline-start: auto;
}
.me-0 {
  margin-inline-end: 0;
}
.me-1 {
  margin-inline-end: var(--mini-space-1);
}
.me-2 {
  margin-inline-end: var(--mini-space-2);
}
.me-3 {
  margin-inline-end: var(--mini-space-3);
}
.me-auto {
  margin-inline-end: auto;
}
.mx-auto {
  margin-inline: auto;
}
.p-0 {
  padding: 0;
}
.p-1 {
  padding: var(--mini-space-1);
}
.p-2 {
  padding: var(--mini-space-2);
}
.p-3 {
  padding: var(--mini-space-3);
}
.p-4 {
  padding: var(--mini-space-4);
}
.px-0 {
  padding-inline: 0;
}
.px-1 {
  padding-inline: var(--mini-space-1);
}
.px-2 {
  padding-inline: var(--mini-space-2);
}
.px-3 {
  padding-inline: var(--mini-space-3);
}
.px-4 {
  padding-inline: var(--mini-space-4);
}
.py-0 {
  padding-block: 0;
}
.py-1 {
  padding-block: var(--mini-space-1);
}
.py-2 {
  padding-block: var(--mini-space-2);
}
.py-3 {
  padding-block: var(--mini-space-3);
}
.py-4 {
  padding-block: var(--mini-space-4);
}
.gap-0 {
  gap: 0;
}
.gap-1 {
  gap: var(--mini-space-1);
}
.gap-2 {
  gap: var(--mini-space-2);
}
.gap-3 {
  gap: var(--mini-space-3);
}
.gap-4 {
  gap: var(--mini-space-4);
}
.gap-5 {
  gap: var(--mini-space-5);
}
`

/** css/check.css: the three-state checkbox alone. */
export const checkCss: string = `/* The three-state checkbox (check.ts), apart from the kit so a component that draws one can take just this
   (check3Css in check.ts); the kit imports it. */

/* .check3 (check.ts): a checkbox with three states, a button with role="checkbox": empty (to do), a
   dash (aria-checked="mixed": doing), a check ("true": done). .pie: a parent's share done (--pie, 0 to
   1). An app may color it (--check-line, --check-bg, --check-doing, --check-done, --check-mark,
   --check-hover), size it (--check-size) and style its border (--check-border-style: dashed, say, for a state of
   its own). */
:where(.check3) {
  position: relative;
}

.check3 {
  flex: none;
  display: inline-grid;
  place-items: center;
  width: var(--check-size, 18px);
  height: var(--check-size, 18px);
  margin: 0;
  padding: 0;
  border: 1.6px var(--check-border-style, solid) var(--check-line, var(--mini-text-muted));
  border-radius: 5px;
  background: var(--check-bg, var(--mini-surface));
  color: var(--check-mark, var(--mini-accent-text));
  vertical-align: middle;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.check3:hover {
  border-color: var(--check-hover, var(--mini-text));
}

.check3:focus-visible {
  outline: 2px solid var(--mini-accent);
  outline-offset: 2px;
}

.check3:disabled {
  opacity: 0.5;
  cursor: default;
}

.check3[aria-checked="true"] {
  border-color: var(--check-done, var(--mini-accent));
  background: var(--check-done, var(--mini-accent));
}

.check3[aria-checked="mixed"] {
  border-color: var(--check-doing, var(--mini-accent));
  background: var(--check-doing, var(--mini-accent));
}

.check3::after {
  content: "";
}

.check3[aria-checked="true"]::after {
  width: 72%;
  height: 72%;
  background: currentColor;
  -webkit-mask: var(--mini-check-mark) center / contain no-repeat;
  mask: var(--mini-check-mark) center / contain no-repeat;
}

.check3[aria-checked="mixed"]::after {
  width: 56%;
  height: 2px;
  border-radius: 1px;
  background: currentColor;
}

.check3.pie {
  border-radius: 50%;
  background: conic-gradient(
    var(--check-done, var(--mini-accent)) calc(var(--pie, 0) * 1turn),
    var(--check-bg, var(--mini-surface)) 0
  );
}

/* its tap area: at least --mini-hit across (44px on a touch screen), drawn as it is (as .hit in the kit) */
.check3::before {
  content: "";
  position: absolute;
  inset: min(0px, (100% - var(--mini-hit)) / 2);
}
`
