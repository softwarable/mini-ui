// The UI kitchen sink (apps.softwarable.com/lab/ui-kitchensink): every class in the mini-css kit and every <ui-…>
// component from @apps/ui, live, in light or dark and in each app's accent. A light-DOM page: the tokens, base and
// kit are page stylesheets, as mini-css's README describes for light DOM.
import '../css/tokens.css'
import '../css/base.css'
import '../css/kit.css'
import './lab.css'
import { renderMarkdown } from '../src/lib/markdown'
import { confirmDialog, hideToast, ICON_GROUPS, iconLabel, iconSvg, toast } from '../src/index'
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Check,
  ChevronDown,
  Copy,
  Download,
  Ellipsis,
  Folder,
  Pencil,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide'
import { type CheckState, check3, clickedTo } from '../src/check'
import { clearDateField, placeMenu } from '../src/kit'
import { colorCss, HUES, paletteSwatches, snapTone, TONES, textOn, toneValue } from '../src/palette'
import { applyTheme, type Theme } from '../src/theme'
import { effect, html, render, signal, unsafeHTML } from 'mini'
import { editorSection } from './editors'
import { nodeSections } from './nodes'

// ---- helpers ----------------------------------------------------------------------------------------------------

type IconRef = Parameters<typeof iconSvg>[0]
/** A line icon drawn with the kit's .icon class (16px; .icon-lg 20px). */
const ki = (ref: IconRef, cls = 'icon') => unsafeHTML(iconSvg(ref, null).replace('<svg ', `<svg class="${cls}" `))

/** One example: a title, the names it shows, the live example and an optional note. */
const demo = (title: string, names: string, body: unknown, note?: unknown) =>
  html`<div class="ks-demo">
    <div class="ks-demo-head"><h3>${title}</h3><code>${names}</code></div>
    <div class="ks-demo-body">${body}</div>
    ${note ? html`<p class="ks-demo-note">${note}</p>` : null}
  </div>`

const section = (id: string, title: string, intro: unknown, body: unknown) =>
  html`<section class="ks-section" id=${id}>
    <h2>${title}</h2>
    <p class="ks-intro">${intro}</p>
    ${body}
  </section>`

const box = (text: string) => html`<div class="ks-box">${text}</div>`

// ---- state ------------------------------------------------------------------------------------------------------

const ACCENTS = {
  mini: { label: 'mini', value: null },
  timeboard: { label: 'Timeboard', value: 'light-dark(#2563eb, #60a5fa)' },
  freemind: { label: 'Free Mind', value: 'light-dark(#5a54d6, #8f8af7)' },
} as const
type Accent = keyof typeof ACCENTS

const theme = signal<Theme>('system')
const accent = signal<Accent>('mini')
effect(() => applyTheme(theme.value))
effect(() => {
  const v = ACCENTS[accent.value].value
  if (v) document.documentElement.style.setProperty('--mini-accent', v)
  else document.documentElement.style.removeProperty('--mini-accent')
})

const seg = signal('Week')
const pressed = signal(true)
const sw1 = signal(true)
const sw2 = signal(false)
const checks = signal<CheckState[]>(['todo', 'doing', 'done'])
const KIT_SWATCHES = paletteSwatches([4])
const kitSwatch = signal<string>('blue-4')
const dateField = signal('2026-11-21')

const dialogOut = signal('')
const iconOut = signal('')
const dateOut = signal('')
const rangeEnd = signal('2026-11-24')
const swatchOut = signal('blue-3')
const gridColor = signal('teal-2')
const tryColor = signal('#3e63dd')
const swatchNone = signal(false)
const customColor = signal('#3e63dd')
const splitView = signal<'side' | 'main'>('main')
const menuOpen = signal(false)
const menuOut = signal('')
const menuDense = signal(false)
const drawerOpen = signal(false)

// ---- the tokens -------------------------------------------------------------------------------------------------

const COLOR_TOKENS = [
  ['--mini-bg', 'the page'],
  ['--mini-surface', 'cards, panels'],
  ['--mini-surface-muted', 'hover, wells'],
  ['--mini-text', 'text'],
  ['--mini-text-muted', 'secondary text'],
  ['--mini-border', 'lines'],
  ['--mini-accent', 'the accent'],
  ['--mini-accent-text', 'text on the accent'],
  ['--mini-ok', 'good'],
  ['--mini-warn', 'careful'],
  ['--mini-danger', 'destructive'],
  ['--mini-fill', 'a hover, a track'],
  ['--mini-fill-strong', 'pressed, a handle'],
  ['--mini-accent-faint', 'a hover in the accent'],
  ['--mini-accent-soft', 'selected, a focus ring'],
  ['--mini-accent-line', 'a border, a bar'],
  ['--mini-ok-soft', 'a note: good'],
  ['--mini-warn-soft', 'a note: careful'],
  ['--mini-danger-soft', 'a note: destructive'],
]
const TEXT_SIZES = ['2xs', 'xs', 'sm', 'base', 'md', 'lg', 'xl', '2xl']
const WEIGHTS = ['normal', 'medium', 'semibold', 'bold', 'heavy']
const SPACES = [1, 2, 3, 4, 5]

const tokens = () =>
  section(
    'tokens',
    'Tokens',
    html`<code>mini-css/tokens.css</code>: every colour is <code>light-dark(light, dark)</code>; an app sets any of them in
    its own theme (the accent switch above does what Timeboard and Free Mind do). The fills and tints are made from them.`,
    html`${demo(
      'Colours',
      '--mini-*',
      html`<div class="ks-colors">
      ${COLOR_TOKENS.map(
        ([t, what]) =>
          html`<div class="ks-color"><i style=${`--c: var(${t})`}></i><span>${t}<br /><small class="text-muted">${what}</small></span></div>`,
      )}
    </div>`,
    )}
  ${demo(
    'Type',
    '--mini-text-2xs … 2xl · --mini-weight-* · --mini-font-ui · --mini-font-mono · --mini-font-serif',
    html`<div class="ks-scale">
      ${TEXT_SIZES.map(
        (s) =>
          html`<code>--mini-text-${s}</code><span style=${`font-size: var(--mini-text-${s})`}>The quick brown fox jumps</span>`,
      )}
      ${WEIGHTS.map(
        (w) =>
          html`<code>--mini-weight-${w}</code><span style=${`font-weight: var(--mini-weight-${w})`}>The quick brown fox jumps</span>`,
      )}
      <code>--mini-font-mono</code><span style="font-family: var(--mini-font-mono)">const total = items.length</span>
      <code>--mini-font-serif</code><span style="font-family: var(--mini-font-serif)">The quick brown fox jumps</span>
    </div>`,
    "Body text is md (15px). --mini-text-input (16px) is fields' text on touch screens, so iOS doesn't zoom in.",
  )}
  ${demo(
    'Spacing',
    '--mini-space-1 … 5',
    html`<div class="ks-scale">
      ${SPACES.map((n) => html`<code>--mini-space-${n}</code><div class="ks-bar" style=${`width: var(--mini-space-${n})`}></div>`)}
    </div>`,
    "4, 8, 16, 24, 48 px: Bootstrap's scale, the same steps as the m-, p- and gap- utilities.",
  )}
  ${demo(
    'Radii and shadows',
    '--mini-radius-sm · --mini-radius · --mini-radius-lg · --mini-radius-pill · --mini-shadow · --mini-shadow-pop',
    html`<div class="ks-tiles">
      ${['radius-sm', 'radius', 'radius-lg', 'radius-pill'].map(
        (r) => html`<div class="ks-tile" style=${`border-radius: var(--mini-${r})`}>--mini-${r}</div>`,
      )}
      <div class="ks-tile" style="border-radius: var(--mini-radius); box-shadow: var(--mini-shadow)">--mini-shadow</div>
      <div class="ks-tile" style="border-radius: var(--mini-radius); box-shadow: var(--mini-shadow-pop)">--mini-shadow-pop</div>
    </div>`,
  )}
  ${demo(
    'Sizes',
    '--mini-control-h · --mini-control-h-sm · --mini-tool-size · --mini-hit · --mini-page-width · --mini-side-width · --mini-gutter · --mini-icon-stroke',
    html`<div class="ks-scale">
      <code>--mini-control-h</code><div class="ks-bar" style="width: 120px; height: var(--mini-control-h)"></div>
      <code>--mini-control-h-sm</code><div class="ks-bar" style="width: 120px; height: var(--mini-control-h-sm)"></div>
      <code>--mini-tool-size</code><div class="ks-bar" style="width: var(--mini-tool-size); height: var(--mini-tool-size)"></div>
      <code>--mini-hit</code><div class="ks-bar" style="width: var(--mini-hit); height: var(--mini-hit)"></div>
      <code>--mini-side-width</code><div class="ks-bar" style="width: var(--mini-side-width)"></div>
      <code>--mini-gutter</code><div class="ks-bar" style="width: var(--mini-gutter)"></div>
    </div>`,
    "The page width (1600px) caps an app's main area; the gutter is 16px, 24px from 768px wide. On a touch screen controls are 44px (small ones 36px), icon buttons 40px and tap areas 44px: open this page on a phone, or in the browser's device mode, to see them.",
  )}`,
  )

// ---- the kit: layout ----------------------------------------------------------------------------------------------

const layout = () =>
  section(
    'layout',
    'Layout',
    html`<code>mini-css/kit.css</code>. Names follow Bootstrap where it has one.`,
    html`${demo(
      'Page and its title row',
      '.page · .page-head',
      html`<div class="page" style="padding: 0">
      <div class="page-head">
        <h1>Projects</h1>
        <button class="btn">${ki(Upload)} Import</button>
        <button class="btn primary">${ki(Plus)} New project</button>
      </div>
      ${box("A tab's content: the same width on every tab, its sides lined up with the header.")}
    </div>`,
    )}
  ${demo(
    'Stacks',
    '.vstack · .hstack · .spacer',
    html`<div class="vstack">
      <div class="hstack">${box('hstack')} ${box('8px apart')} ${box('wraps')}<span class="spacer"></span>${box('after .spacer')}</div>
      ${box('vstack: one under another')} ${box('16px apart')}
    </div>`,
  )}
  ${demo(
    'Columns',
    '.cols (--col-min) · .cols-2 · .cols-3',
    html`<div class="vstack">
      <div class="cols">${box('.cols')} ${box('as many as fit')} ${box('at least 260px')}</div>
      <div class="cols-2">${box('.cols-2')} ${box('two equal')}</div>
      <div class="cols-3">${box('.cols-3')} ${box('three')} ${box('one on narrow screens')}</div>
    </div>`,
  )}
  ${demo(
    'Side and main',
    '.split > .split-side + .split-main · .split-back · .split-end · container-type: inline-size',
    html`<div class="ks-cq vstack">
      <div class="split" data-view=${splitView}>
        <div class="split-side vstack">
          ${box('.split-side: a list')}
          <button type="button" class="linkbtn" @click=${() => (splitView.value = 'main')}>Open an item</button>
        </div>
        <div class="split-main vstack">
          <button type="button" class="btn sm split-back" @click=${() => (splitView.value = 'side')}>‹ Back</button>
          ${box('.split-main. Under 760px of container, one at a time (data-view="side" | "main"); .split-back shows only then.')}
        </div>
      </div>
      <div class="split-end">
        <div class="split-side">${box(".split-end's side: search, filters")}</div>
        <div class="split-main">${box('.split-main first, the side at the end. Under 760px both show, the side above.')}</div>
      </div>
    </div>`,
  )}`,
  )

// ---- the kit: surfaces ----------------------------------------------------------------------------------------------

const surfaces = () =>
  section(
    'surfaces',
    'Surfaces',
    'Cards and lists.',
    html`${demo(
      'Card',
      '.card · .card.flush > .card-head + .card-body',
      html`<div class="cols-2">
      <div class="card"><h3 class="mt-0">A card</h3><p class="mb-0">16px inside, the surface colour, a line around.</p></div>
      <div class="card flush">
        <div class="card-head"><h3>With a head</h3><span class="spacer"></span><button class="tool" aria-label="More">${ki(Ellipsis)}</button></div>
        <div class="card-body">.card.flush has no padding of its own: the head and the body bring theirs.</div>
      </div>
    </div>`,
    )}
  ${demo(
    'List',
    '.list · .card.flush.list',
    html`<div class="card flush list">
      ${['Design review', 'Ship the update', 'Plan the quarter'].map(
        (t, i) =>
          html`<div class="hstack">${ki(Folder)} ${t}<span class="spacer"></span><span class="badge">${i + 2}</span></div>`,
      )}
    </div>`,
    'Rows with a line between; inside a .card.flush, the card is the list.',
  )}`,
  )

// ---- the kit: buttons -----------------------------------------------------------------------------------------------

const buttons = () =>
  section(
    'buttons',
    'Buttons',
    'Text buttons, icon buttons, groups and segmented buttons.',
    html`${demo(
      'Buttons',
      '.btn · .primary · .ghost · .danger · .danger.armed · .sm · [aria-pressed] · [aria-disabled] · :disabled',
      html`<div class="vstack">
      <div class="hstack">
        <button class="btn">Default</button>
        <button class="btn primary">Primary</button>
        <button class="btn ghost">Ghost</button>
        <button class="btn danger">Danger</button>
        <button class="btn danger armed">Danger, armed</button>
      </div>
      <div class="hstack">
        <button class="btn sm">Small</button>
        <button class="btn sm primary">${ki(Check)} Small primary</button>
        <button class="btn" aria-pressed=${String(pressed.value)} @click=${() => (pressed.value = !pressed.value)}>
          ${ki(Star)} Toggle (${pressed.value ? 'on' : 'off'})
        </button>
        <button class="btn" aria-disabled="true">aria-disabled</button>
        <button class="btn" disabled>Disabled</button>
      </div>
    </div>`,
      'A danger button is "armed" for a second click that confirms.',
    )}
  ${demo(
    'Icon buttons and links',
    '.tool · .tool[aria-pressed] · .linkbtn',
    html`<div class="hstack">
      <button class="tool" aria-label="Search">${ki(Search)}</button>
      <button class="tool" aria-label="Settings">${ki(Settings)}</button>
      <button class="tool" aria-pressed="true" aria-label="Notifications">${ki(Bell)}</button>
      <button class="linkbtn">A button that looks like a link</button>
    </div>`,
  )}
  ${demo(
    'Tap areas',
    '.hit · .check3',
    html`<div class="hstack gap-4 ks-hits">
      <button class="hit ks-mini" aria-label="Remove">${ki(X)}</button>
      ${check3('todo', { label: 'A task' })}
      <span class="text-sm text-muted">← the dashed lines: where each one takes a tap</span>
    </div>`,
    "A small control taps as --mini-hit across (24px, 44px on a touch screen) but is drawn as it is. Nearby controls' areas overlap, the later one on top: keep them --mini-hit apart where you can.",
  )}
  ${demo(
    'Joined buttons',
    '.btn-group · .seg > button[aria-pressed]',
    html`<div class="hstack gap-4">
      <div class="btn-group">
        <button class="btn primary">${ki(Download)} Export</button>
        <button class="btn primary" aria-label="More export options">${ki(ChevronDown)}</button>
      </div>
      <div class="seg" role="group" aria-label="Range">
        ${['Day', 'Week', 'Month'].map(
          (v) => html`<button aria-pressed=${String(seg.value === v)} @click=${() => (seg.value = v)}>${v}</button>`,
        )}
      </div>
    </div>`,
    'A split button (.btn-group), and one-of-several (.seg).',
  )}`,
  )

// ---- the kit: fields ----------------------------------------------------------------------------------------------

const fields = () =>
  section(
    'fields',
    'Fields',
    'Inputs, selects, checkboxes, switches and joined controls.',
    html`${demo(
      'Fields and labels',
      'label.label > .field (input, select, textarea) · .field.sm',
      html`<div class="cols-2">
      <label class="label">Name<input class="field" placeholder="Ada Lovelace" /></label>
      <label class="label">Kind<select class="field"><option>Project</option><option>Area</option><option>Resource</option></select></label>
      <label class="label">Notes<textarea class="field" rows="3" placeholder="A few lines…"></textarea></label>
      <div class="vstack">
        <label class="label">Small<input class="field sm" placeholder=".field.sm" /></label>
        <label class="label">Disabled<input class="field" disabled value="Can't change this" /></label>
      </div>
    </div>`,
    )}
  ${demo(
    'Choices',
    'fieldset.group > legend.label · checkbox · radio · input.switch',
    html`<div class="cols-3">
      <fieldset class="group">
        <legend class="label">Show</legend>
        <label><input type="checkbox" checked /> Done tasks</label>
        <label><input type="checkbox" /> Archived lists</label>
      </fieldset>
      <fieldset class="group">
        <legend class="label">Sort by</legend>
        <label><input type="radio" name="ks-sort" checked /> Date</label>
        <label><input type="radio" name="ks-sort" /> Name</label>
      </fieldset>
      <fieldset class="group">
        <legend class="label">Switches</legend>
        <label><input type="checkbox" class="switch" .checked=${sw1.value} @change=${(e: Event) => (sw1.value = (e.target as HTMLInputElement).checked)} /> Sync (${sw1.value ? 'on' : 'off'})</label>
        <label><input type="checkbox" class="switch" .checked=${sw2.value} @change=${(e: Event) => (sw2.value = (e.target as HTMLInputElement).checked)} /> Reminders (${sw2.value ? 'on' : 'off'})</label>
      </fieldset>
    </div>`,
  )}
  ${demo(
    'Three-state checkbox',
    '.check3[aria-checked=false | mixed | true] · .check3.pie · check3() in mini-css/check',
    html`<div class="hstack gap-3">
      ${checks.value.map((s, i) =>
        check3(s, {
          onClick: (e) => {
            const next = [...checks.value]
            next[i] = clickedTo(s, e)
            checks.value = next
          },
        }),
      )}
      ${check3('todo', { pie: 0.35, label: 'A parent, 35% done' })} ${check3('todo', { pie: 0.7, label: 'A parent, 70% done' })}
    </div>`,
    'Click to move on: to do → doing → done (Shift, ⌘ or Ctrl: straight to done). The pies are parents, part done.',
  )}
  ${demo(
    'Joined controls',
    '.input-group > .input-group-text + .field + .btn · clearDateField()',
    html`<div class="cols-2">
      <div class="input-group">
        <span class="input-group-text">${ki(Search)}</span>
        <input class="field" placeholder="Search" />
        <button class="btn">Go</button>
      </div>
      <div class="input-group">
        <input class="field" type="date" .value=${dateField.value} @input=${(e: Event) => (dateField.value = (e.target as HTMLInputElement).value)} />
        <button class="btn clear-field" aria-label="Clear the date" @click=${clearDateField}>${ki(X)}</button>
      </div>
    </div>`,
    html`The date: <span class="ks-out">${dateField.value || '(none)'}</span>`,
  )}`,
  )

// ---- the kit: figures ----------------------------------------------------------------------------------------------

const figures = () =>
  section(
    'figures',
    'Figures and badges',
    'Numbers side by side, parts of a whole, and small labels.',
    html`${demo(
      'Stats',
      '.stats > .stat (.ok .bad) > .stat-label + .stat-value',
      html`<div class="stats">
      <div class="stat"><div class="stat-label">Open</div><div class="stat-value">24</div></div>
      <div class="stat ok"><div class="stat-label">Done this week</div><div class="stat-value">17</div></div>
      <div class="stat bad"><div class="stat-label">Overdue</div><div class="stat-value">3</div></div>
    </div>`,
    )}
  ${demo(
    'Meter',
    '.meter > span (width: a share; .soft .bad)',
    html`<div class="vstack">
      <div class="meter"><span style="width: 45%"></span><span class="soft" style="width: 25%"></span><span class="bad" style="width: 10%"></span></div>
      <p class="hint mb-0">45% done, 25% doing, 10% overdue.</p>
    </div>`,
  )}
  ${demo(
    'Badges',
    '.badge · .accent · .ok · .warn · .bad · with an .icon',
    html`<div class="hstack">
      <span class="badge">12</span><span class="badge accent">New</span><span class="badge ok">${ki(Check)} Synced</span>
      <span class="badge warn">Due soon</span><span class="badge bad">Overdue</span>
    </div>`,
  )}`,
  )

// ---- the kit: menus and swatches -----------------------------------------------------------------------------------

const placeKitMenu = (e: Event) => placeMenu(e, document.getElementById('ks-kit-menu-btn'))
const kitMenus = () =>
  section(
    'kit-menus',
    'Menus and swatches (CSS)',
    html`The kit's CSS-only versions, on the browser's popover. The components below (<code>&lt;ui-menu&gt;</code>,
    <code>&lt;ui-swatches&gt;</code>) are what Timeboard and Free Mind use.`,
    html`${demo(
      'Popover menu',
      '.menu[popover] > .item · hr · placeMenu() in mini-css/kit',
      html`<button class="btn" id="ks-kit-menu-btn" popovertarget="ks-kit-menu">${ki(Ellipsis)} Open the menu</button>
      <div class="menu" popover id="ks-kit-menu" @beforetoggle=${placeKitMenu} @toggle=${placeKitMenu}>
        <button class="item">${ki(Pencil)} Rename</button>
        <button class="item">${ki(Copy)} Duplicate</button>
        <button class="item" disabled>${ki(ArrowUp)} Move up</button>
        <hr />
        <button class="item">${ki(Trash2)} Delete</button>
      </div>`,
      'placeMenu() opens it under its button (or above, with more room there), inside the screen.',
    )}
  ${demo(
    'Swatches',
    '.swatches > button[aria-pressed] · .none · label.custom > input[type=color] · paletteSwatches() in mini-css/palette',
    html`<div class="swatches">
      ${KIT_SWATCHES.map(
        (c) =>
          html`<button aria-label=${c.label} aria-pressed=${String(kitSwatch.value === c.key)} style=${`background: ${c.color}`} @click=${() => (kitSwatch.value = c.key)}></button>`,
      )}
      <button class="none" aria-label="No colour" aria-pressed=${String(kitSwatch.value === '')} @click=${() => (kitSwatch.value = '')}></button>
      <label class="custom" title="Custom colour"><input type="color" @input=${(e: Event) => (kitSwatch.value = (e.target as HTMLInputElement).value)} /></label>
    </div>`,
    html`Picked: <span class="ks-out">${kitSwatch.value || 'none'}</span>`,
  )}`,
  )

// ---- the kit: messages, prose, text ---------------------------------------------------------------------------------

const messages = () =>
  section(
    'messages',
    'Messages',
    'Nothing here yet, a hint, an error.',
    demo(
      'Messages',
      '.empty · .hint · .err',
      html`<div class="vstack">
      <div class="empty">No projects yet. Add one to get started.</div>
      <p class="hint mb-0">Hints are muted, smaller text under a control.</p>
      <p class="err mb-0">Couldn't save: the file is read-only.</p>
    </div>`,
    ),
  )

const MARKDOWN = `# A heading
## A smaller one
Text with **bold**, *italic*, ~~struck~~, \`code\` and [a link](https://apps.softwarable.com).
- A list
- [ ] A task to do
- [x] A task done
1. Numbered
2. Items
> A quote, set apart.
\`\`\`
const notes = renderMarkdown(text)
\`\`\`
---
After the rule.`
const PROSE_TABLE =
  '<table><thead><tr><th>Format</th><th>Typed</th></tr></thead><tbody><tr><td>Bold</td><td><code>**bold**</code></td></tr><tr><td>Task</td><td><code>- [ ] task</code></td></tr></tbody></table>'
// Pictures and math, which our Markdown doesn't write either: a picture drawn, one held back (a card with its alt
// text and site), and MathML inline and as a block.
const PROSE_PICTURE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 120'%3E%3Cdefs%3E%3ClinearGradient id='g'%3E%3Cstop offset='0' stop-color='%233e63dd'/%3E%3Cstop offset='1' stop-color='%2312a594'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='320' height='120' fill='url(%23g)'/%3E%3C/svg%3E"
const PROSE_EXTRAS = `<p><span class="md-image"><img src="${PROSE_PICTURE}" alt="A gradient" width="320" height="120"></span></p>
<p><a class="md-image held" href="https://example.com/photo.jpg">A photo of the harbour <small>example.com</small></a></p>
<p>Inline math: <math><msup><mi>a</mi><mn>2</mn></msup><mo>+</mo><msup><mi>b</mi><mn>2</mn></msup><mo>=</mo><msup><mi>c</mi><mn>2</mn></msup></math>, and a block:</p>
<math display="block"><mi>x</mi><mo>=</mo><mfrac><mrow><mo>−</mo><mi>b</mi><mo>±</mo><msqrt><msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><mn>4</mn><mi>a</mi><mi>c</mi></msqrt></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac></math>`

const prose = () =>
  section(
    'prose',
    'Prose',
    html`Formatted text as a Markdown renderer writes it. This is <code>@apps/core</code>'s <code>renderMarkdown()</code>
    (Free Mind's notes), then what the kit styles that our Markdown doesn't write: a table, pictures (.md-image, one
    held back as a card) and MathML.`,
    demo(
      'Prose',
      '.prose · .md-image (.held) · math',
      html`<div class="prose">${unsafeHTML(renderMarkdown(MARKDOWN) + PROSE_TABLE + PROSE_EXTRAS)}</div>`,
    ),
  )

const text = () =>
  section(
    'text',
    'Text and utilities',
    'Text sizes and weights, display and flex helpers, and spacing.',
    html`${demo(
      'Text',
      '.lead · .text-xs · .text-sm · .text-lg · .text-muted · .fw-normal · .fw-semibold · .text-center · .text-end · .truncate · .nowrap',
      html`<div class="vstack gap-2">
      <p class="lead mb-0">.lead: an opening line, a little larger.</p>
      <div class="hstack"><span class="text-xs">.text-xs</span><span class="text-sm">.text-sm</span><span>body</span><span class="text-lg">.text-lg</span></div>
      <div class="hstack"><span class="text-muted">.text-muted</span><span class="fw-normal">.fw-normal</span><span class="fw-semibold">.fw-semibold</span></div>
      <div class="text-center">.text-center</div>
      <div class="text-end">.text-end</div>
      <div class="truncate" style="max-width: 320px">.truncate: a long line that doesn't fit is cut short with an ellipsis at the end</div>
    </div>`,
    )}
  ${demo(
    'Display and flex',
    '.d-none · .d-block · .d-flex · .d-grid · .flex-1 · .flex-wrap · .align-items-center · .justify-content-between · .justify-content-end · .w-100 · .min-w-0',
    html`<div class="vstack">
      <div class="d-flex justify-content-between align-items-center">${box('.d-flex')} ${box('.justify-content-between')}</div>
      <div class="d-flex gap-2">${box('fixed')}<div class="flex-1">${box('.flex-1 takes the rest')}</div></div>
      <div class="d-flex justify-content-end">${box('.justify-content-end')}</div>
    </div>`,
  )}
  ${demo(
    'Spacing utilities',
    'm-0 · mt- mb- my- 0–5 · ms- me- 0–3, auto · mx-auto · p- px- py- 0–4 · gap-0 … 5',
    html`<div class="vstack">
      <div class="d-flex align-items-start flex-wrap">${[0, 1, 2, 3, 4, 5].map((n) => html`<div class=${`mt-${n} me-2`}>${box(`mt-${n}`)}</div>`)}</div>
      <div class="d-flex">${['ms-0', 'ms-1', 'ms-2', 'ms-3'].map((c) => html`<div class=${c}>${box(c)}</div>`)}<div class="ms-auto">${box('ms-auto')}</div></div>
      <div class="d-flex"><div class="mx-auto">${box('mx-auto')}</div></div>
      <div class="d-flex flex-wrap gap-2">${[1, 2, 3, 4].map((n) => html`<div class=${`p-${n} ks-box`}>p-${n}</div>`)}</div>
      <div class="d-flex flex-wrap gap-2">${[1, 2, 3, 4].map((n) => html`<div class=${`px-${n} ks-box`}>px-${n}</div>`)}</div>
      <div class="d-flex flex-wrap gap-2">${[1, 2, 3, 4].map((n) => html`<div class=${`py-${n} ks-box`}>py-${n}</div>`)}</div>
      ${[0, 1, 2, 3, 4, 5].map((n) => html`<div class=${`d-flex gap-${n}`}>${box(`gap-${n}`)} ${box('between')} ${box('these')}</div>`)}
    </div>`,
    '1 = 4px, 2 = 8px, 3 = 16px, 4 = 24px, 5 = 48px. s and e are start and end (left and right in English). mb- and my- take the same steps as mt-; there is no pt-, pb-, ps- or pe-.',
  )}`,
  )

// ---- icons ---------------------------------------------------------------------------------------------------------

const PREVIEW_THEMES = ['light', 'dark'] as const
/** A box that shows its content in one theme, whatever the page's: color-scheme picks light-dark()'s side, but the
 * tokens take the page's theme wherever they're used, so the boxes use the values themselves (toneValue(), and the
 * page's colours and the text on a tone as tokens.css has them). */
const PAGE = {
  bg: 'light-dark(#f6f5f1, #121620)',
  text: 'light-dark(#1d1c1a, #e3e7f1)',
  muted: 'light-dark(#6b6860, #9aa3b9)',
}
const onTone = (tone: number) => (tone <= 3 ? PAGE.text : 'light-dark(#ffffff, #141824)')
const inTheme = (theme: 'light' | 'dark', body: unknown) =>
  html`<div class="ks-theme" style=${`color-scheme: ${theme}; background: ${PAGE.bg}; color: ${PAGE.text}; --ks-muted: ${PAGE.muted}`}>
    <div class="ks-theme-name">${theme === 'light' ? 'Light' : 'Dark'}</div>
    ${body}
  </div>`

const palette = () =>
  section(
    'palette',
    'Palette',
    html`<code>mini-css/palette.ts</code> and the tokens it writes into <code>tokens.css</code>: 12 hues in 5 tones
      (1 subtle … 5 strong), each with a light and a dark colour, worked out in OKLCH so a tone is as light in every
      hue. Saved as a key: <code>blue-3</code>.`,
    html`${demo(
      'Hues and tones',
      '--mini-{hue}-{1…5} · --mini-on-tone-{1…5}',
      html`<div class="cols-2">
        ${PREVIEW_THEMES.map((theme) =>
          inTheme(
            theme,
            html`<div class="ks-palette">
              <span></span>${HUES.map((h) => html`<span class="ks-palette-hue">${h.name}</span>`)}
              ${TONES.map(
                (t) =>
                  html`<span class="ks-palette-tone">${t}</span>${HUES.map(
                    (h) =>
                      html`<span
                        class="ks-palette-cell"
                        title=${`${h.name}-${t}`}
                        style=${`background: ${toneValue(h.name, t)}; color: ${onTone(t)}`}
                        >Aa</span
                      >`,
                  )}`,
              )}
            </div>`,
          ),
        )}
      </div>`,
      html`"Aa" is the text that goes on each tone (<code>--mini-on-tone-N</code>): the page's text on 1–3, the inverse on
        4–5, at least 4.5:1 everywhere (tested). In dark, a tone keeps its place: 1 is still the most subtle.`,
    )}
    ${demo(
      'A custom colour',
      "colorCss('#rrggbb') · snapTone() · textOn()",
      html`<div class="hstack gap-3">
        <label class="label mb-0">Pick any colour<input type="color" class="field" style="width: 72px; padding: 2px" .value=${tryColor.value} @input=${(e: Event) => (tryColor.value = (e.target as HTMLInputElement).value)} /></label>
        <div class="ks-swatch-picked" style=${`background: ${tryColor.value}`} title="As picked">As picked</div>
        ${PREVIEW_THEMES.map((theme) =>
          inTheme(
            theme,
            html`<div class="ks-swatch-picked" style=${`background: ${colorCss(tryColor.value)}; color: ${onTone(snapTone(tryColor.value))}`}>
              Tone ${snapTone(tryColor.value)}
            </div>`,
          ),
        )}
      </div>`,
      html`Saved as it was picked (<span class="ks-out">${tryColor.value}</span>); drawn with its hue and chroma at the
        nearest tone (<span class="ks-out">${snapTone(tryColor.value)}</span>), so it has a dark version and readable
        text like the palette's colours.`,
    )}`,
  )

const icons = () =>
  section(
    'icons',
    'Icons',
    html`Lucide line icons. An app's own controls import them by name from <code>lucide</code>; the item icons (the ones
    people pick, saved in their data) are <code>@apps/ui</code>'s catalogue.`,
    html`${demo(
      'Sizes',
      '.icon (16px) · .icon-lg (20px) · icon(ref, size) from @apps/ui',
      html`<div class="hstack gap-3">
      ${[Star, Bell, Folder, Settings].map((i) => ki(i))} ${[Star, Bell, Folder, Settings].map((i) => ki(i, 'icon icon-lg'))}
    </div>`,
    )}
  ${demo(
    'Item icons',
    'ICON_GROUPS · ITEM_ICONS · icon(name)',
    ICON_GROUPS.map(
      ([group, names]) => html`<div class="ks-group">
        <h4>${group} <span class="text-muted fw-normal">${names.length}</span></h4>
        <div class="ks-icons">
          ${names.map((n) => html`<figure>${unsafeHTML(iconSvg(n, 22))}<figcaption>${iconLabel(n)}</figcaption></figure>`)}
        </div>
      </div>`,
    ),
    'A name never goes away: when Lucide renames an icon, the old name keeps drawing it (ICON_ALIASES).',
  )}`,
  )

// ---- @apps/ui components ----------------------------------------------------------------------------------------------

// The palette's tone 3 (mini-css/palette): the colours the swatch examples offer.
const COLORS = paletteSwatches([3])
const pickedEvent = <T>(e: Event) => (e as CustomEvent<T>).detail

const uiToast = () =>
  section(
    'ui-toast',
    '<ui-toast>',
    html`A short message at the bottom. <code>toast(text, options?)</code>; put <code>&lt;ui-toast&gt;</code> in the
    page once.`,
    demo(
      'Toast',
      "toast('Saved') · { action, onAction } · { ms: 0 } · hideToast()",
      html`<div class="hstack">
      <button class="btn" @click=${() => toast('Exported 12 items')}>Show a toast</button>
      <button class="btn" @click=${() => toast('Deleted “Garden”', { action: 'Undo', onAction: () => toast('Restored') })}>With Undo</button>
      <button class="btn" @click=${() => toast('Stays until hidden', { ms: 0 })}>Until hidden</button>
      <button class="btn ghost" @click=${hideToast}>Hide it</button>
    </div>`,
      '2.6 s, or 5 s with an action; a newer one replaces it.',
    ),
  )

const uiDialog = () =>
  section(
    'ui-dialog',
    '<ui-dialog>',
    html`"Are you sure?" in the page: <code>await confirmDialog({ title, body, confirmLabel, danger })</code>.`,
    demo(
      'Confirm',
      'confirmDialog() · isDialogOpen() · closeDialog()',
      html`<div class="hstack">
      <button
        class="btn"
        @click=${async () => {
          const ok = await confirmDialog({
            title: 'Leave without saving?',
            body: 'Your changes stay on this device.',
            confirmLabel: 'Leave',
          })
          dialogOut.value = ok ? 'confirmed' : 'cancelled'
        }}
      >
        Ask
      </button>
      <button
        class="btn danger"
        @click=${async () => {
          const ok = await confirmDialog({
            title: 'Delete this list?',
            body: "This can't be undone.",
            confirmLabel: 'Delete',
            danger: true,
          })
          dialogOut.value = ok ? 'deleted' : 'cancelled'
        }}
      >
        Ask (danger)
      </button>
      <span class="ks-out">${dialogOut.value}</span>
    </div>`,
      'Enter confirms, Esc or a click outside cancels; Tab stays between its two buttons.',
    ),
  )

const uiIconPicker = () =>
  section(
    'ui-icon-picker',
    '<ui-icon-picker>',
    'Pick an item icon: every group with a search box, or a compact grid, or a few chosen groups or icons.',
    html`${demo(
      'Full',
      '<ui-icon-picker .value>',
      html`<div class="ks-picker"><ui-icon-picker .value=${iconOut.value} @pick=${(e: Event) => (iconOut.value = pickedEvent<{ icon: string | null }>(e).icon ?? '')}></ui-icon-picker></div>`,
      html`Picked: <span class="ks-out">${iconOut.value || '(none)'}</span>. Type to search (name, group or a word); Enter takes the first found.`,
    )}
  ${demo(
    'Compact, chosen groups, chosen icons',
    'compact · groups · icons · nosearch · noremove',
    html`<div class="cols-3">
      <div class="ks-picker"><ui-icon-picker compact noremove .groups=${['Mark', 'Status']} .value=${iconOut.value} @pick=${(e: Event) => (iconOut.value = pickedEvent<{ icon: string | null }>(e).icon ?? '')}></ui-icon-picker></div>
      <div class="ks-picker"><ui-icon-picker nosearch .groups=${['Places']} .value=${iconOut.value} @pick=${(e: Event) => (iconOut.value = pickedEvent<{ icon: string | null }>(e).icon ?? '')}></ui-icon-picker></div>
      <div class="ks-picker"><ui-icon-picker compact noremove .icons=${['phone', 'plane', 'book-open', 'heart', 'star', 'flag']} .value=${iconOut.value} @pick=${(e: Event) => (iconOut.value = pickedEvent<{ icon: string | null }>(e).icon ?? '')}></ui-icon-picker></div>
    </div>`,
    'Colours: --ui-picked-bg and --ui-picked-color. Sizes: --ui-icon-cell, --ui-icon-glyph, --ui-icon-list-height.',
  )}`,
  )

const uiDatePicker = () =>
  section(
    'ui-date-picker',
    '<ui-date-picker>',
    'A month of days to pick from. Days are text in local time (2026-11-21), as in @apps/core.',
    html`${demo(
      'Three ways',
      'value · month-pick · clearable · shortcuts · range-start/-end · min',
      html`<div class="hstack gap-3" style="align-items: flex-start">
      <div class="ks-cal">
        <ui-date-picker .value=${dateOut.value} @pick=${(e: Event) => (dateOut.value = pickedEvent<{ value: string | null }>(e).value ?? '')}></ui-date-picker>
      </div>
      <div class="ks-cal" style="width: 260px">
        <ui-date-picker
          style="--ui-date-cell: 1fr; --ui-date-cell-height: 30px; --ui-date-foot-basis: auto"
          .value=${dateOut.value}
          month-pick
          clearable
          .shortcuts=${[{ key: 'today', label: 'Today' }]}
          @pick=${(e: Event) => (dateOut.value = pickedEvent<{ value: string | null }>(e).value ?? '')}
          @shortcut=${() => (dateOut.value = new Date().toLocaleDateString('en-CA'))}
        ></ui-date-picker>
      </div>
      <div class="ks-cal">
        <ui-date-picker
          .value=${rangeEnd.value}
          .rangeStart=${'2026-11-18'}
          .rangeEnd=${rangeEnd.value}
          .min=${'2026-11-18'}
          @pick=${(e: Event) => (rangeEnd.value = pickedEvent<{ value: string }>(e).value)}
        ></ui-date-picker>
      </div>
    </div>`,
      html`Left: a day. Middle: Free Mind's (a whole month, Today, Clear; 1fr fills the width). Right: Timeboard's end
      date (a range from the 18th, nothing before it). Picked: <span class="ks-out">${dateOut.value || '(none)'}</span>,
      end <span class="ks-out">${rangeEnd.value}</span>`,
    )}`,
  )

const uiSwatches = () =>
  section(
    'ui-swatches',
    '<ui-swatches>',
    "A row of colours to pick from; the app brings its own colours (here, the palette's).",
    html`${demo(
      'Swatches',
      '.colors · value · custom · auto · none · none-on · mixed',
      html`<div class="vstack">
      <ui-swatches .colors=${COLORS} .value=${swatchOut.value} @pick=${(e: Event) => (swatchOut.value = pickedEvent<{ value: string | null }>(e).value ?? '')}></ui-swatches>
      <ui-swatches
        style="--ui-swatch-size: 30px; --ui-swatch-gap: 8px"
        .colors=${COLORS}
        .value=${swatchOut.value}
        .custom=${customColor.value}
        @pick=${(e: Event) => (swatchOut.value = pickedEvent<{ value: string | null }>(e).value ?? '')}
        @custom=${(e: Event) => {
          customColor.value = pickedEvent<{ color: string }>(e).color
          swatchOut.value = customColor.value
        }}
      ></ui-swatches>
      <ui-swatches
        auto
        none="No background or border"
        .noneOn=${swatchNone.value}
        .colors=${COLORS}
        .value=${swatchOut.value === 'auto' ? '' : swatchOut.value}
        @pick=${(e: Event) => (swatchOut.value = pickedEvent<{ value: string | null }>(e).value ?? 'auto')}
        @none=${() => (swatchNone.value = !swatchNone.value)}
      ></ui-swatches>
      <ui-swatches mixed .colors=${COLORS}></ui-swatches>
    </div>`,
      html`Plain; with a custom colour (Timeboard's toolbar); with Automatic and "none" (Free Mind's); mixed (several
      items, different colours). Picked: <span class="ks-out">${swatchOut.value}</span>${swatchNone.value ? ', none on' : ''}`,
    )}
    ${demo(
      'The whole palette',
      'columns="12" · paletteSwatches() · custom',
      html`<ui-swatches
        columns="12"
        style="--ui-swatch-size: 26px"
        .colors=${paletteSwatches()}
        .value=${gridColor.value}
        .custom=${gridColor.value.startsWith('#') ? gridColor.value : '#3e63dd'}
        @pick=${(e: Event) => (gridColor.value = pickedEvent<{ value: string }>(e).value)}
        @custom=${(e: Event) => (gridColor.value = pickedEvent<{ color: string }>(e).color)}
      ></ui-swatches>`,
      html`Hues across, tones down; ← → ↑ ↓ move. Picked:
        <span class="ks-chip" style=${`background: ${colorCss(gridColor.value)}; color: ${textOn(gridColor.value)}`}>${gridColor.value}</span>`,
    )}`,
  )

const uiMenu = () =>
  section(
    'ui-menu',
    '<ui-menu>',
    "A pop-up menu around the app's own items; the menu brings the frame and the keyboard.",
    demo(
      'Menu',
      '<ui-menu .open anchor> · role="menuitem" · close event',
      html`<div class="ks-menu-wrap">
        <button class="btn" aria-haspopup="menu" @click=${() => (menuOpen.value = !menuOpen.value)}>${ki(Ellipsis)} Options</button>
        <ui-menu .open=${menuOpen.value} @close=${() => (menuOpen.value = false)}>
          ${[
            [Pencil, 'Rename'],
            [Copy, 'Duplicate'],
            [ArrowUp, 'Move up'],
            [ArrowDown, 'Move down'],
          ].map(
            ([i, t]) =>
              html`<button role="menuitem" @click=${() => (menuOut.value = t as string)}>${ki(i as IconRef)} ${t}</button>`,
          )}
          <hr />
          <div class="ks-menu-row">Compact <input type="checkbox" class="switch" aria-label="Compact" .checked=${menuDense.value} @change=${(e: Event) => (menuDense.value = (e.target as HTMLInputElement).checked)} /></div>
          <hr />
          <button role="menuitem" class="danger" @click=${() => (menuOut.value = 'Delete')}>${ki(Trash2)} Delete</button>
        </ui-menu>
      </div>
      <span class="ks-out ms-3">${menuOut.value ? `picked: ${menuOut.value}` : ''}${menuDense.value ? ' · compact on' : ''}</span>`,
      "↓ ↑ Home End move (from the button too), Esc closes and goes back to the button, Tab away or a press outside closes it. The switch doesn't close it; a menuitem does.",
    ),
  )

const uiDrawer = () =>
  section(
    'ui-drawer',
    '<ui-drawer>',
    "A panel that slides in from the left, around the app's own content.",
    demo(
      'Drawer',
      '<ui-drawer .open anchor dismissable keep> · close event',
      html`<button class="btn" id="ks-drawer-btn" @click=${() => (drawerOpen.value = !drawerOpen.value)}>${drawerOpen.value ? 'Close' : 'Open'} the drawer</button>`,
      "Dismissable (Free Mind's canvases): a press outside or Esc closes it. Without it, it stays (Timeboard's lists).",
    ),
  )

// ---- the page -------------------------------------------------------------------------------------------------------

const NAV: [string, [string, string][]][] = [
  [
    'mini-css',
    [
      ['tokens', 'Tokens'],
      ['layout', 'Layout'],
      ['surfaces', 'Surfaces'],
      ['buttons', 'Buttons'],
      ['fields', 'Fields'],
      ['figures', 'Figures and badges'],
      ['kit-menus', 'Menus and swatches (CSS)'],
      ['messages', 'Messages'],
      ['prose', 'Prose'],
      ['text', 'Text and utilities'],
      ['palette', 'Palette'],
    ],
  ],
  [
    '@apps/ui',
    [
      ['icons', 'Icons'],
      ['ui-toast', 'Toast'],
      ['ui-dialog', 'Dialog'],
      ['ui-icon-picker', 'Icon picker'],
      ['ui-date-picker', 'Date picker'],
      ['ui-swatches', 'Swatches'],
      ['ui-menu', 'Menu'],
      ['ui-drawer', 'Drawer'],
      ['ui-node', 'Node'],
      ['ui-title', 'Title'],
      ['ui-note', 'Note'],
      ['ui-editor', 'Editor'],
    ],
  ],
]

const view = () => html`<header class="ks-top">
    <h1>UI kitchen sink</h1>
    <span class="ks-sub">mini-css kit · @apps/ui components</span>
    <div class="ks-controls">
      <div class="seg" role="group" aria-label="Theme">
        ${(['system', 'light', 'dark'] as Theme[]).map(
          (t) =>
            html`<button aria-pressed=${String(theme.value === t)} @click=${() => (theme.value = t)}>${t[0].toUpperCase() + t.slice(1)}</button>`,
        )}
      </div>
      <div class="seg" role="group" aria-label="Accent">
        ${(Object.keys(ACCENTS) as Accent[]).map(
          (a) =>
            html`<button aria-pressed=${String(accent.value === a)} @click=${() => (accent.value = a)}>${ACCENTS[a].label}</button>`,
        )}
      </div>
    </div>
  </header>
  <div class="ks">
    <nav class="ks-nav" aria-label="Contents">
      ${NAV.map(([group, links]) => html`<h4>${group}</h4>${links.map(([id, label]) => html`<a href=${`#${id}`}>${label}</a>`)}`)}
    </nav>
    <main>
      ${tokens()} ${layout()} ${surfaces()} ${buttons()} ${fields()} ${figures()} ${kitMenus()} ${messages()} ${prose()}
      ${text()} ${palette()} ${icons()} ${uiToast()} ${uiDialog()} ${uiIconPicker()} ${uiDatePicker()} ${uiSwatches()}
      ${uiMenu()} ${uiDrawer()} ${nodeSections(section, demo)} ${editorSection(section, demo)}
    </main>
  </div>
  <ui-drawer
    class="ks-drawer"
    role="complementary"
    aria-label="Example drawer"
    anchor="#ks-drawer-btn"
    dismissable
    keep="ui-toast, ui-dialog"
    .open=${drawerOpen.value}
    @close=${() => (drawerOpen.value = false)}
  >
    <div class="ks-drawer-head">
      <h3>Canvases</h3>
      <button class="btn sm primary">${ki(Plus)} New</button>
      <button class="tool" aria-label="Close" @click=${() => (drawerOpen.value = false)}>${ki(X)}</button>
    </div>
    <div class="ks-drawer-body">
      <div class="list">${['Trip plans', 'Garden', 'Reading list', 'Ideas'].map((t) => html`<div class="hstack">${ki(Folder)} ${t}</div>`)}</div>
    </div>
    <div class="ks-drawer-foot"><button class="btn w-100">${ki(Download)} Download all</button></div>
  </ui-drawer>
  <ui-toast></ui-toast>
  <ui-dialog></ui-dialog>`

const app = document.getElementById('app') as HTMLElement
effect(() => render(view(), app))
