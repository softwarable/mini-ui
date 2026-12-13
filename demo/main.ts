// The demo page (pnpm dev): every class in the kit and every <mini-…> component, live, in light or dark and in a
// few accents. A light-DOM page: the tokens, base and kit are page stylesheets, as the README describes for light
// DOM.
import '../css/tokens.css'
import '../css/base.css'
import '../css/kit.css'
import './lab.css'
import { renderMarkdown } from '../src/lib/markdown'
import { confirmDialog, hideToast, toast } from '../src/index'
import { iconLabel, iconSvg } from '../src/icons'
import { demoIcons } from './icon-set'
import '../src/date-picker'
import '../src/icon-picker'
import '../src/swatches'
import {
  ArrowDown,
  ArrowUp,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Download,
  Ellipsis,
  Folder,
  Heart,
  Pencil,
  Phone,
  Plane,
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
import { dataSection, feedbackSection, navigationSection, overlaySection } from './kit-more'
import { colorCss, HUES, paletteSwatches, snapTone, TONES, textOn, toneValue } from '../src/palette'
import { applyTheme, type Theme } from '../src/theme'
import { effect, html, render, signal, unsafeHTML } from 'mini'
import { htmlEditorSection } from './editors'
import { editingSections } from './editing'

// ---- helpers ----------------------------------------------------------------------------------------------------

type IconRef = Parameters<typeof iconSvg>[0]
/** A line icon drawn with the kit's .mini-icon class (16px; .mini-icon-lg 20px). */
const ki = (ref: IconRef, cls = 'mini-icon') => unsafeHTML(iconSvg(ref, null).replace('<svg ', `<svg class="${cls}" `))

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
  blue: { label: 'Blue', value: 'light-dark(#2563eb, #60a5fa)' },
  rose: { label: 'Rose', value: 'light-dark(#be185d, #f472b6)' },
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

const sample = () => html`<div class="mini-card mini-vstack mini-gap-2">
          <div class="mini-hstack"><button class="mini-btn">Cancel</button><button class="mini-btn primary">Save</button></div>
          <input class="mini-field" placeholder="A field" />
        </div>`

const tokens = () =>
  section(
    'tokens',
    'Tokens',
    html`<code>css/tokens.css</code>: every colour is <code>light-dark(light, dark)</code>; an app sets any of them in
    its own theme (the accent switch above does that). The fills and tints are made from them.`,
    html`${demo(
      'Colours',
      '--mini-*',
      html`<div class="ks-colors">
      ${COLOR_TOKENS.map(
        ([t, what]) =>
          html`<div class="ks-color"><i style=${`--c: var(${t})`}></i><span>${t}<br /><small class="mini-text-muted">${what}</small></span></div>`,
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
  )}
  ${demo(
    'A part of the page, restyled',
    '--mini-btn-* · --mini-field-* · --mini-card-* · --mini-badge-radius · --mini-menu-* · --mini-tool-radius',
    html`<div class="mini-cols-2">
      <div>${sample()}</div>
      <div style="--mini-btn-radius: var(--mini-radius-pill); --mini-btn-px: 18px; --mini-field-radius: var(--mini-radius-pill); --mini-card-radius: 4px; --mini-card-bg: var(--mini-surface-muted); --mini-card-shadow: none">${sample()}</div>
    </div>`,
    'The same buttons, field and card; on the right, set inside a box: pill buttons and fields, a square card. Set on anything, they reach everything inside it, components too.',
  )}
  ${demo(
    'Motion and stacking',
    '--mini-duration-fast · --mini-duration · --mini-duration-slow · --mini-ease · --mini-ease-spring · --mini-z-drawer · -menu · -popover · -dialog · -toast',
    html`<div class="ks-scale">
      <code>--mini-duration-fast</code><span>120ms: a dialog fades in</span>
      <code>--mini-duration</code><span>150ms: a menu, a toast, a switch</span>
      <code>--mini-duration-slow</code><span>380ms: the drawer slides (with --mini-ease-spring)</span>
      <code>--mini-z-*</code><span>drawer 100 · menu 200 · popover 300 · dialog 400 · toast 500</span>
    </div>`,
    'With reduced motion (the system setting) every duration is 0: nothing slides or fades.',
  )}`,
  )

// ---- the kit: layout ----------------------------------------------------------------------------------------------

const layout = () =>
  section(
    'layout',
    'Layout',
    html`<code>css/kit.css</code>. Names follow Bootstrap where it has one, with <code>mini-</code> in front.`,
    html`${demo(
      'Page and its title row',
      '.mini-page · .mini-page-head',
      html`<div class="mini-page" style="padding: 0">
      <div class="mini-page-head">
        <h1>Projects</h1>
        <button class="mini-btn">${ki(Upload)} Import</button>
        <button class="mini-btn primary">${ki(Plus)} New project</button>
      </div>
      ${box("A tab's content: the same width on every tab, its sides lined up with the header.")}
    </div>`,
    )}
  ${demo(
    'Stacks',
    '.mini-vstack · .mini-hstack · .mini-spacer',
    html`<div class="mini-vstack">
      <div class="mini-hstack">${box('mini-hstack')} ${box('8px apart')} ${box('wraps')}<span class="mini-spacer"></span>${box('after .mini-spacer')}</div>
      ${box('vstack: one under another')} ${box('16px apart')}
    </div>`,
  )}
  ${demo(
    'Columns',
    '.mini-cols (--mini-col-min) · .mini-cols-2 · .mini-cols-3',
    html`<div class="mini-vstack">
      <div class="mini-cols">${box('.mini-cols')} ${box('as many as fit')} ${box('at least 260px')}</div>
      <div class="mini-cols-2">${box('.mini-cols-2')} ${box('two equal')}</div>
      <div class="mini-cols-3">${box('.mini-cols-3')} ${box('three')} ${box('one on narrow screens')}</div>
    </div>`,
  )}
  ${demo(
    'Side and main',
    '.mini-split > .split-side + .split-main · .split-back · .mini-split-end · container-type: inline-size',
    html`<div class="ks-cq mini-vstack">
      <div class="mini-split" data-view=${splitView}>
        <div class="split-side mini-vstack">
          ${box('.split-side: a list')}
          <button type="button" class="mini-linkbtn" @click=${() => (splitView.value = 'main')}>Open an item</button>
        </div>
        <div class="split-main mini-vstack">
          <button type="button" class="mini-btn sm split-back" @click=${() => (splitView.value = 'side')}>‹ Back</button>
          ${box('.split-main. Under 760px of container, one at a time (data-view="side" | "main"); .split-back shows only then.')}
        </div>
      </div>
      <div class="mini-split-end">
        <div class="split-side">${box(".mini-split-end's side: search, filters")}</div>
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
      '.mini-card · .mini-card.flush > .mini-card-head + .mini-card-body',
      html`<div class="mini-cols-2">
      <div class="mini-card"><h3 class="mini-mt-0">A card</h3><p class="mini-mb-0">16px inside, the surface colour, a line around.</p></div>
      <div class="mini-card flush">
        <div class="mini-card-head"><h3>With a head</h3><span class="mini-spacer"></span><button class="mini-tool" aria-label="More">${ki(Ellipsis)}</button></div>
        <div class="mini-card-body">.mini-card.flush has no padding of its own: the head and the body bring theirs.</div>
      </div>
    </div>`,
    )}
  ${demo(
    'List',
    '.mini-list · .mini-card.flush.mini-list',
    html`<div class="mini-card flush mini-list">
      ${['Design review', 'Ship the update', 'Plan the quarter'].map(
        (t, i) =>
          html`<div class="mini-hstack">${ki(Folder)} ${t}<span class="mini-spacer"></span><span class="mini-badge">${i + 2}</span></div>`,
      )}
    </div>`,
    'Rows with a line between; inside a .mini-card.flush, the card is the list.',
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
      '.mini-btn · .primary · .ghost · .danger · .danger.armed · .primary.danger · .sm · [aria-pressed] · [aria-disabled] · :disabled',
      html`<div class="mini-vstack">
      <div class="mini-hstack">
        <button class="mini-btn">Default</button>
        <button class="mini-btn primary">Primary</button>
        <button class="mini-btn ghost">Ghost</button>
        <button class="mini-btn danger">Danger</button>
        <button class="mini-btn danger armed">Danger, armed</button>
        <button class="mini-btn primary danger">Delete</button>
      </div>
      <div class="mini-hstack">
        <button class="mini-btn sm">Small</button>
        <button class="mini-btn sm primary">${ki(Check)} Small primary</button>
        <button class="mini-btn" aria-pressed=${String(pressed.value)} @click=${() => (pressed.value = !pressed.value)}>
          ${ki(Star)} Toggle (${pressed.value ? 'on' : 'off'})
        </button>
        <button class="mini-btn" aria-disabled="true">aria-disabled</button>
        <button class="mini-btn" disabled>Disabled</button>
      </div>
    </div>`,
      'A danger button is "armed" for a second click that confirms; a solid one (.primary.danger) confirms something destructive, as a dialog\'s Delete.',
    )}
  ${demo(
    'Icon buttons and links',
    '.mini-tool · .mini-tool[aria-pressed] · .mini-linkbtn',
    html`<div class="mini-hstack">
      <button class="mini-tool" aria-label="Search">${ki(Search)}</button>
      <button class="mini-tool" aria-label="Settings">${ki(Settings)}</button>
      <button class="mini-tool" aria-pressed="true" aria-label="Notifications">${ki(Bell)}</button>
      <button class="mini-linkbtn">A button that looks like a link</button>
    </div>`,
  )}
  ${demo(
    'Tap areas',
    '.mini-hit · .mini-check3',
    html`<div class="mini-hstack mini-gap-4 ks-hits">
      <button class="mini-hit ks-mini" aria-label="Remove">${ki(X)}</button>
      ${check3('todo', { label: 'A task' })}
      <span class="mini-text-sm mini-text-muted">← the dashed lines: where each one takes a tap</span>
    </div>`,
    "A small control taps as --mini-hit across (24px, 44px on a touch screen) but is drawn as it is. Nearby controls' areas overlap, the later one on top: keep them --mini-hit apart where you can.",
  )}
  ${demo(
    'Joined buttons',
    '.mini-btn-group · .mini-seg > button[aria-pressed]',
    html`<div class="mini-hstack mini-gap-4">
      <div class="mini-btn-group">
        <button class="mini-btn primary">${ki(Download)} Export</button>
        <button class="mini-btn primary" aria-label="More export options">${ki(ChevronDown)}</button>
      </div>
      <div class="mini-seg" role="group" aria-label="Range">
        ${['Day', 'Week', 'Month'].map(
          (v) => html`<button aria-pressed=${String(seg.value === v)} @click=${() => (seg.value = v)}>${v}</button>`,
        )}
      </div>
    </div>`,
    'A split button (.mini-btn-group), and one-of-several (.mini-seg).',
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
      'label.mini-label > .mini-field (input, select, textarea) · .mini-field.sm',
      html`<div class="mini-cols-2">
      <label class="mini-label">Name<input class="mini-field" placeholder="Ada Lovelace" /></label>
      <label class="mini-label">Kind<select class="mini-field"><option>Project</option><option>Area</option><option>Resource</option></select></label>
      <label class="mini-label">Notes<textarea class="mini-field" rows="3" placeholder="A few lines…"></textarea></label>
      <div class="mini-vstack">
        <label class="mini-label">Small<input class="mini-field sm" placeholder=".mini-field.sm" /></label>
        <label class="mini-label">Disabled<input class="mini-field" disabled value="Can't change this" /></label>
      </div>
    </div>`,
    )}
  ${demo(
    'Choices',
    'fieldset.mini-group > legend.mini-label · checkbox · radio · input.mini-switch',
    html`<div class="mini-cols-3">
      <fieldset class="mini-group">
        <legend class="mini-label">Show</legend>
        <label><input type="checkbox" checked /> Done tasks</label>
        <label><input type="checkbox" /> Archived lists</label>
      </fieldset>
      <fieldset class="mini-group">
        <legend class="mini-label">Sort by</legend>
        <label><input type="radio" name="ks-sort" checked /> Date</label>
        <label><input type="radio" name="ks-sort" /> Name</label>
      </fieldset>
      <fieldset class="mini-group">
        <legend class="mini-label">Switches</legend>
        <label><input type="checkbox" class="mini-switch" .checked=${sw1.value} @change=${(e: Event) => (sw1.value = (e.target as HTMLInputElement).checked)} /> Sync (${sw1.value ? 'on' : 'off'})</label>
        <label><input type="checkbox" class="mini-switch" .checked=${sw2.value} @change=${(e: Event) => (sw2.value = (e.target as HTMLInputElement).checked)} /> Reminders (${sw2.value ? 'on' : 'off'})</label>
      </fieldset>
    </div>`,
  )}
  ${demo(
    'Three-state checkbox',
    '.mini-check3[aria-checked=false | mixed | true] · .mini-check3.pie · check3() in mini-ui/check',
    html`<div class="mini-hstack mini-gap-3">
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
    '.mini-input-group > .mini-input-group-text + .mini-field + .mini-btn · clearDateField()',
    html`<div class="mini-cols-2">
      <div class="mini-input-group">
        <span class="mini-input-group-text">${ki(Search)}</span>
        <input class="mini-field" placeholder="Search" />
        <button class="mini-btn">Go</button>
      </div>
      <div class="mini-input-group">
        <input class="mini-field" type="date" .value=${dateField.value} @input=${(e: Event) => (dateField.value = (e.target as HTMLInputElement).value)} />
        <button class="mini-btn clear-field" aria-label="Clear the date" @click=${clearDateField}>${ki(X)}</button>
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
      '.mini-stats > .mini-stat (.ok .bad) > .mini-stat-label + .mini-stat-value',
      html`<div class="mini-stats">
      <div class="mini-stat"><div class="mini-stat-label">Open</div><div class="mini-stat-value">24</div></div>
      <div class="mini-stat ok"><div class="mini-stat-label">Done this week</div><div class="mini-stat-value">17</div></div>
      <div class="mini-stat bad"><div class="mini-stat-label">Overdue</div><div class="mini-stat-value">3</div></div>
    </div>`,
    )}
  ${demo(
    'Meter',
    '.mini-meter > span (width: a share; .soft .bad)',
    html`<div class="mini-vstack">
      <div class="mini-meter"><span style="width: 45%"></span><span class="soft" style="width: 25%"></span><span class="bad" style="width: 10%"></span></div>
      <p class="mini-hint mini-mb-0">45% done, 25% doing, 10% overdue.</p>
    </div>`,
  )}
  ${demo(
    'Badges',
    '.mini-badge · .accent · .ok · .warn · .bad · with an .mini-icon',
    html`<div class="mini-hstack">
      <span class="mini-badge">12</span><span class="mini-badge accent">New</span><span class="mini-badge ok">${ki(Check)} Synced</span>
      <span class="mini-badge warn">Due soon</span><span class="mini-badge bad">Overdue</span>
    </div>`,
  )}`,
  )

// ---- the kit: menus and swatches -----------------------------------------------------------------------------------

const placeKitMenu = (e: Event) => placeMenu(e, document.getElementById('ks-kit-menu-btn'))
const kitMenus = () =>
  section(
    'kit-menus',
    'Menus and swatches (CSS)',
    html`The kit's CSS-only versions, on the browser's popover. The components below (<code>&lt;mini-menu&gt;</code>,
    <code>&lt;mini-swatches&gt;</code>) add the behaviour.`,
    html`${demo(
      'Popover menu',
      '.mini-menu[popover] > .item · hr · placeMenu() in mini-ui/kit',
      html`<button class="mini-btn" id="ks-kit-menu-btn" popovertarget="ks-kit-menu">${ki(Ellipsis)} Open the menu</button>
      <div class="mini-menu" popover id="ks-kit-menu" @beforetoggle=${placeKitMenu} @toggle=${placeKitMenu}>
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
    '.mini-swatches > button[aria-pressed] · .none · label.custom > input[type=color] · paletteSwatches() in mini-ui/palette',
    html`<div class="mini-swatches">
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
      '.mini-empty · .mini-hint · .mini-err',
      html`<div class="mini-vstack">
      <div class="mini-empty">No projects yet. Add one to get started.</div>
      <p class="mini-hint mini-mb-0">Hints are muted, smaller text under a control.</p>
      <p class="mini-err mini-mb-0">Couldn't save: the file is read-only.</p>
    </div>`,
    ),
  )

const MARKDOWN = `# A heading
## A smaller one
Text with **bold**, *italic*, ~~struck~~, \`code\` and [a link](https://example.com).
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
    html`Formatted text as a Markdown renderer writes it. This is <code>renderMarkdown()</code> (the notes'
    markdown, in src/lib), then what the kit styles that our Markdown doesn't write: a table, pictures (.md-image, one
    held back as a card) and MathML.`,
    demo(
      'Prose',
      '.mini-prose · .md-image (.held) · math',
      html`<div class="mini-prose">${unsafeHTML(renderMarkdown(MARKDOWN) + PROSE_TABLE + PROSE_EXTRAS)}</div>`,
    ),
  )

const text = () =>
  section(
    'text',
    'Text and utilities',
    'Text sizes and weights, display and flex helpers, and spacing.',
    html`${demo(
      'Text',
      '.mini-lead · .mini-text-xs · .mini-text-sm · .mini-text-lg · .mini-text-muted · .mini-fw-normal · .mini-fw-semibold · .mini-text-center · .mini-text-end · .mini-truncate · .mini-nowrap',
      html`<div class="mini-vstack mini-gap-2">
      <p class="mini-lead mini-mb-0">.mini-lead: an opening line, a little larger.</p>
      <div class="mini-hstack"><span class="mini-text-xs">.mini-text-xs</span><span class="mini-text-sm">.mini-text-sm</span><span>body</span><span class="mini-text-lg">.mini-text-lg</span></div>
      <div class="mini-hstack"><span class="mini-text-muted">.mini-text-muted</span><span class="mini-fw-normal">.mini-fw-normal</span><span class="mini-fw-semibold">.mini-fw-semibold</span></div>
      <div class="mini-text-center">.mini-text-center</div>
      <div class="mini-text-end">.mini-text-end</div>
      <div class="mini-truncate" style="max-width: 320px">.mini-truncate: a long line that doesn't fit is cut short with an ellipsis at the end</div>
    </div>`,
    )}
  ${demo(
    'Display and flex',
    '.mini-d-none · .mini-d-block · .mini-d-flex · .mini-d-grid · .mini-flex-1 · .mini-flex-wrap · .mini-align-items-center · .mini-justify-content-between · .mini-justify-content-end · .mini-w-100 · .mini-min-w-0',
    html`<div class="mini-vstack">
      <div class="mini-d-flex mini-justify-content-between mini-align-items-center">${box('.mini-d-flex')} ${box('.mini-justify-content-between')}</div>
      <div class="mini-d-flex mini-gap-2">${box('fixed')}<div class="mini-flex-1">${box('.mini-flex-1 takes the rest')}</div></div>
      <div class="mini-d-flex mini-justify-content-end">${box('.mini-justify-content-end')}</div>
    </div>`,
  )}
  ${demo(
    'Spacing utilities',
    'm-0 · mt- mb- my- 0–5 · ms- me- 0–3, auto · mx-auto · p- px- py- 0–4 · gap-0 … 5',
    html`<div class="mini-vstack">
      <div class="mini-d-flex align-items-start mini-flex-wrap">${[0, 1, 2, 3, 4, 5].map((n) => html`<div class=${`mini-mt-${n} mini-me-2`}>${box(`mini-mt-${n}`)}</div>`)}</div>
      <div class="mini-d-flex">${['ms-0', 'ms-1', 'ms-2', 'ms-3'].map((c) => html`<div class=${`mini-${c}`}>${box(`mini-${c}`)}</div>`)}<div class="mini-ms-auto">${box('mini-ms-auto')}</div></div>
      <div class="mini-d-flex"><div class="mini-mx-auto">${box('mini-mx-auto')}</div></div>
      <div class="mini-d-flex mini-flex-wrap mini-gap-2">${[1, 2, 3, 4].map((n) => html`<div class=${`mini-p-${n} ks-box`}>mini-p-${n}</div>`)}</div>
      <div class="mini-d-flex mini-flex-wrap mini-gap-2">${[1, 2, 3, 4].map((n) => html`<div class=${`mini-px-${n} ks-box`}>mini-px-${n}</div>`)}</div>
      <div class="mini-d-flex mini-flex-wrap mini-gap-2">${[1, 2, 3, 4].map((n) => html`<div class=${`mini-py-${n} ks-box`}>mini-py-${n}</div>`)}</div>
      ${[0, 1, 2, 3, 4, 5].map((n) => html`<div class=${`mini-d-flex mini-gap-${n}`}>${box(`mini-gap-${n}`)} ${box('between')} ${box('these')}</div>`)}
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
    html`<code>src/palette.ts</code> and the tokens it writes into <code>tokens.css</code>: 12 hues in 5 tones
      (1 subtle … 5 strong), each with a light and a dark colour, worked out in OKLCH so a tone is as light in every
      hue. Saved as a key: <code>blue-3</code>.`,
    html`${demo(
      'Hues and tones',
      '--mini-{hue}-{1…5} · --mini-on-tone-{1…5}',
      html`<div class="mini-cols-2">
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
      html`<div class="mini-hstack mini-gap-3">
        <label class="mini-label mini-mb-0">Pick any colour<input type="color" class="mini-field" style="width: 72px; padding: 2px" .value=${tryColor.value} @input=${(e: Event) => (tryColor.value = (e.target as HTMLInputElement).value)} /></label>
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
    html`Lucide line icons. mini-ui has the everyday control icons; any other comes from <code>lucide</code> (only what
    is imported gets bundled). An app names its own icons with <code>iconSet()</code>, for the picker and for names
    saved in its data.`,
    html`${demo(
      'Sizes',
      '.mini-icon (16px) · .mini-icon-lg (20px) · icon(ref, size) from mini-ui',
      html`<div class="mini-hstack mini-gap-3">
      ${[Star, Bell, Folder, Settings].map((i) => ki(i))} ${[Star, Bell, Folder, Settings].map((i) => ki(i, 'mini-icon mini-icon-lg'))}
    </div>`,
    )}
  ${demo(
    'An app’s icons by name',
    'iconSet(icons, { groups, words, aliases }) · set.icon(name)',
    demoIcons.groups.map(
      ([group, names]) => html`<div class="ks-group">
        <h4>${group} <span class="mini-text-muted mini-fw-normal">${names.length}</span></h4>
        <div class="ks-icons">
          ${names.map((n) => html`<figure>${demoIcons.icon(n, 22)}<figcaption>${iconLabel(n)}</figcaption></figure>`)}
        </div>
      </div>`,
    ),
    'This demo’s set (demo/icon-set.ts). Saved names never go away: when Lucide renames an icon, the old name goes in aliases and keeps drawing it.',
  )}`,
  )

// ---- components -----------------------------------------------------------------------------------------------------

// The palette's tone 3 (mini-ui/palette): the colours the swatch examples offer.
const COLORS = paletteSwatches([3])
const pickedEvent = <T>(e: Event) => (e as CustomEvent<T>).detail

const uiToast = () =>
  section(
    'mini-toast',
    '<mini-toast>',
    html`A short message at the bottom. <code>toast(text, options?)</code>; put <code>&lt;mini-toast&gt;</code> in the
    page once.`,
    html`${demo(
      'Toast',
      "toast('Saved') · { action, onAction } · { ms: 0 } · hideToast()",
      html`<div class="mini-hstack">
      <button class="mini-btn" @click=${() => toast('Exported 12 items')}>Show a toast</button>
      <button class="mini-btn" @click=${() => toast('Deleted “Garden”', { action: 'Undo', onAction: () => toast('Restored') })}>With Undo</button>
      <button class="mini-btn" @click=${() => toast('Stays until hidden', { ms: 0 })}>Until hidden</button>
      <button class="mini-btn ghost" @click=${hideToast}>Hide it</button>
    </div>`,
      '2.6 s, or 5 s with an action; a newer one replaces it.',
    )}
    ${demo(
      'Tones',
      "{ tone: 'accent' | 'ok' | 'warn' | 'danger' }",
      html`<div class="mini-hstack">
      <button class="mini-btn" @click=${() => toast('A new version is ready', { tone: 'accent' })}>accent</button>
      <button class="mini-btn" @click=${() => toast('Saved', { tone: 'ok' })}>ok</button>
      <button class="mini-btn" @click=${() => toast('Storage is almost full', { tone: 'warn' })}>warn</button>
      <button class="mini-btn" @click=${() => toast('Couldn’t save', { tone: 'danger', action: 'Retry', onAction: () => toast('Saved', { tone: 'ok' }) })}>danger, with Retry</button>
    </div>`,
      'A solid fill in the tone and its icon, so the meaning doesn’t rest on colour alone.',
    )}`,
  )

const uiDialog = () =>
  section(
    'mini-dialog',
    '<mini-dialog>',
    html`"Are you sure?" in the page: <code>await confirmDialog({ title, body, confirmLabel, danger })</code>.`,
    demo(
      'Confirm',
      'confirmDialog() · isDialogOpen() · closeDialog()',
      html`<div class="mini-hstack">
      <button
        class="mini-btn"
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
        class="mini-btn"
        @click=${async () => {
          const ok = await confirmDialog({
            title: 'Remove this person?',
            confirmLabel: 'Remove them from the project and every one of its environments',
            danger: true,
          })
          dialogOut.value = ok ? 'confirmed' : 'cancelled'
        }}
      >
        A long label
      </button>
      <button
        class="mini-btn danger"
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
    'mini-icon-picker',
    '<mini-icon-picker>',
    'Pick one of the app’s icons (.icons: an iconSet() or a plain map): every group with a search box, or a compact grid, or a few chosen groups.',
    html`${demo(
      'Full',
      '<mini-icon-picker .icons .value>',
      html`<div class="ks-picker"><mini-icon-picker .icons=${demoIcons} .value=${iconOut.value} @pick=${(e: Event) => (iconOut.value = pickedEvent<{ icon: string | null }>(e).icon ?? '')}></mini-icon-picker></div>`,
      html`Picked: <span class="ks-out">${iconOut.value || '(none)'}</span>. Type to search (name, group or a word); Enter takes the first found.`,
    )}
  ${demo(
    'Compact, chosen groups, chosen icons',
    'compact · groups · a plain map · nosearch · noremove',
    html`<div class="mini-cols-3">
      <div class="ks-picker"><mini-icon-picker compact noremove .icons=${demoIcons} .groups=${['Mark', 'Status']} .value=${iconOut.value} @pick=${(e: Event) => (iconOut.value = pickedEvent<{ icon: string | null }>(e).icon ?? '')}></mini-icon-picker></div>
      <div class="ks-picker"><mini-icon-picker nosearch .icons=${demoIcons} .groups=${['Places']} .value=${iconOut.value} @pick=${(e: Event) => (iconOut.value = pickedEvent<{ icon: string | null }>(e).icon ?? '')}></mini-icon-picker></div>
      <div class="ks-picker"><mini-icon-picker compact noremove .icons=${{ phone: Phone, plane: Plane, 'book-open': BookOpen, heart: Heart }} .value=${iconOut.value} @pick=${(e: Event) => (iconOut.value = pickedEvent<{ icon: string | null }>(e).icon ?? '')}></mini-icon-picker></div>
    </div>`,
    'Colours: --mini-picked-bg and --mini-picked-color. Sizes: --mini-icon-cell, --mini-icon-glyph, --mini-icon-list-height.',
  )}`,
  )

const uiDatePicker = () =>
  section(
    'mini-date-picker',
    '<mini-date-picker>',
    'A month of days to pick from. Days are text in local time (2026-11-21).',
    html`${demo(
      'Three ways',
      'value · month-pick · clearable · shortcuts · range-start/-end · min',
      html`<div class="mini-hstack mini-gap-3" style="align-items: flex-start">
      <div class="ks-cal">
        <mini-date-picker .value=${dateOut.value} @pick=${(e: Event) => (dateOut.value = pickedEvent<{ value: string | null }>(e).value ?? '')}></mini-date-picker>
      </div>
      <div class="ks-cal" style="width: 260px">
        <mini-date-picker
          style="--mini-date-cell: 1fr; --mini-date-cell-height: 30px; --mini-date-foot-basis: auto"
          .value=${dateOut.value}
          month-pick
          clearable
          .shortcuts=${[{ key: 'today', label: 'Today' }]}
          @pick=${(e: Event) => (dateOut.value = pickedEvent<{ value: string | null }>(e).value ?? '')}
          @shortcut=${() => (dateOut.value = new Date().toLocaleDateString('en-CA'))}
        ></mini-date-picker>
      </div>
      <div class="ks-cal">
        <mini-date-picker
          .value=${rangeEnd.value}
          .rangeStart=${'2026-11-18'}
          .rangeEnd=${rangeEnd.value}
          .min=${'2026-11-18'}
          @pick=${(e: Event) => (rangeEnd.value = pickedEvent<{ value: string }>(e).value)}
        ></mini-date-picker>
      </div>
    </div>`,
      html`Left: a day. Middle: a whole month, Today and Clear (1fr fills the width). Right: an end
      date (a range from the 18th, nothing before it). Picked: <span class="ks-out">${dateOut.value || '(none)'}</span>,
      end <span class="ks-out">${rangeEnd.value}</span>`,
    )}`,
  )

const uiSwatches = () =>
  section(
    'mini-swatches',
    '<mini-swatches>',
    "A row of colours to pick from; the app brings its own colours (here, the palette's).",
    html`${demo(
      'Swatches',
      '.colors · value · custom · auto · none · none-on · mixed',
      html`<div class="mini-vstack">
      <mini-swatches .colors=${COLORS} .value=${swatchOut.value} @pick=${(e: Event) => (swatchOut.value = pickedEvent<{ value: string | null }>(e).value ?? '')}></mini-swatches>
      <mini-swatches
        style="--mini-swatch-size: 30px; --mini-swatch-gap: 8px"
        .colors=${COLORS}
        .value=${swatchOut.value}
        .custom=${customColor.value}
        @pick=${(e: Event) => (swatchOut.value = pickedEvent<{ value: string | null }>(e).value ?? '')}
        @custom=${(e: Event) => {
          customColor.value = pickedEvent<{ color: string }>(e).color
          swatchOut.value = customColor.value
        }}
      ></mini-swatches>
      <mini-swatches
        auto
        none="No background or border"
        .noneOn=${swatchNone.value}
        .colors=${COLORS}
        .value=${swatchOut.value === 'auto' ? '' : swatchOut.value}
        @pick=${(e: Event) => (swatchOut.value = pickedEvent<{ value: string | null }>(e).value ?? 'auto')}
        @none=${() => (swatchNone.value = !swatchNone.value)}
      ></mini-swatches>
      <mini-swatches mixed .colors=${COLORS}></mini-swatches>
    </div>`,
      html`Plain; with a custom colour; with Automatic and "none"; mixed (several
      items, different colours). Picked: <span class="ks-out">${swatchOut.value}</span>${swatchNone.value ? ', none on' : ''}`,
    )}
    ${demo(
      'The whole palette',
      'columns="12" · paletteSwatches() · custom',
      html`<mini-swatches
        columns="12"
        style="--mini-swatch-size: 26px"
        .colors=${paletteSwatches()}
        .value=${gridColor.value}
        .custom=${gridColor.value.startsWith('#') ? gridColor.value : '#3e63dd'}
        @pick=${(e: Event) => (gridColor.value = pickedEvent<{ value: string }>(e).value)}
        @custom=${(e: Event) => (gridColor.value = pickedEvent<{ color: string }>(e).color)}
      ></mini-swatches>`,
      html`Hues across, tones down; ← → ↑ ↓ move. Picked:
        <span class="ks-chip" style=${`background: ${colorCss(gridColor.value)}; color: ${textOn(gridColor.value)}`}>${gridColor.value}</span>`,
    )}`,
  )

const uiMenu = () =>
  section(
    'mini-menu',
    '<mini-menu>',
    "A pop-up menu around the app's own items; the menu brings the frame and the keyboard.",
    demo(
      'Menu',
      '<mini-menu .open anchor placement> · role="menuitem" · close event',
      html`<div class="ks-menu-wrap">
        <button class="mini-btn" aria-haspopup="menu" @click=${() => (menuOpen.value = !menuOpen.value)}>${ki(Ellipsis)} Options</button>
        <mini-menu .open=${menuOpen.value} @close=${() => (menuOpen.value = false)}>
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
          <div class="ks-menu-row">Compact <input type="checkbox" class="mini-switch" aria-label="Compact" .checked=${menuDense.value} @change=${(e: Event) => (menuDense.value = (e.target as HTMLInputElement).checked)} /></div>
          <hr />
          <button role="menuitem" class="danger" @click=${() => (menuOut.value = 'Delete')}>${ki(Trash2)} Delete</button>
        </mini-menu>
      </div>
      <span class="ks-out mini-ms-3">${menuOut.value ? `picked: ${menuOut.value}` : ''}${menuDense.value ? ' · compact on' : ''}</span>`,
      "↓ ↑ Home End move (from the button too), Esc closes and goes back to the button, Tab away or a press outside closes it. The switch doesn't close it; a menuitem does.",
    ),
  )

const uiDrawer = () =>
  section(
    'mini-drawer',
    '<mini-drawer>',
    "A panel that slides in from the left, around the app's own content.",
    demo(
      'Drawer',
      '<mini-drawer .open anchor dismissable keep> · close event',
      html`<button class="mini-btn" id="ks-drawer-btn" @click=${() => (drawerOpen.value = !drawerOpen.value)}>${drawerOpen.value ? 'Close' : 'Open'} the drawer</button>`,
      'Dismissable: a press outside or Esc closes it. Without it, it stays (a list beside the main view).',
    ),
  )

// ---- the page -------------------------------------------------------------------------------------------------------

const NAV: [string, [string, string][]][] = [
  [
    'Kit (CSS)',
    [
      ['tokens', 'Tokens'],
      ['layout', 'Layout'],
      ['surfaces', 'Surfaces'],
      ['buttons', 'Buttons'],
      ['fields', 'Fields'],
      ['figures', 'Figures and badges'],
      ['kit-menus', 'Menus and swatches (CSS)'],
      ['messages', 'Messages'],
      ['overlays', 'Overlays'],
      ['navigation', 'Navigation'],
      ['data', 'Data'],
      ['feedback', 'Feedback'],
      ['prose', 'Prose'],
      ['text', 'Text and utilities'],
      ['palette', 'Palette'],
    ],
  ],
  [
    'Components',
    [
      ['icons', 'Icons'],
      ['mini-toast', 'Toast'],
      ['mini-dialog', 'Dialog'],
      ['mini-icon-picker', 'Icon picker'],
      ['mini-date-picker', 'Date picker'],
      ['mini-swatches', 'Swatches'],
      ['mini-menu', 'Menu'],
      ['mini-drawer', 'Drawer'],
      ['mini-textedit', 'Text edit'],
      ['mini-md-editor', 'Markdown editor'],
      ['mini-html-editor', 'HTML editor'],
    ],
  ],
]

const view = () => html`<header class="ks-top">
    <h1>mini-ui</h1>
    <span class="ks-sub">tokens · kit · components</span>
    <div class="ks-controls">
      <div class="mini-seg" role="group" aria-label="Theme">
        ${(['system', 'light', 'dark'] as Theme[]).map(
          (t) =>
            html`<button aria-pressed=${String(theme.value === t)} @click=${() => (theme.value = t)}>${t[0].toUpperCase() + t.slice(1)}</button>`,
        )}
      </div>
      <div class="mini-seg" role="group" aria-label="Accent">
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
      ${tokens()} ${layout()} ${surfaces()} ${buttons()} ${fields()} ${figures()} ${kitMenus()} ${messages()}
      ${overlaySection(section, demo)} ${navigationSection(section, demo)} ${dataSection(section, demo)} ${feedbackSection(section, demo)}
      ${prose()}
      ${text()} ${palette()} ${icons()} ${uiToast()} ${uiDialog()} ${uiIconPicker()} ${uiDatePicker()} ${uiSwatches()}
      ${uiMenu()} ${uiDrawer()} ${editingSections(section, demo)} ${htmlEditorSection(section, demo)}
    </main>
  </div>
  <mini-drawer
    class="ks-drawer"
    role="complementary"
    aria-label="Example drawer"
    anchor="#ks-drawer-btn"
    dismissable
    keep="mini-toast, mini-dialog"
    .open=${drawerOpen.value}
    @close=${() => (drawerOpen.value = false)}
  >
    <div class="ks-drawer-head">
      <h3>Canvases</h3>
      <button class="mini-btn sm primary">${ki(Plus)} New</button>
      <button class="mini-tool" aria-label="Close" @click=${() => (drawerOpen.value = false)}>${ki(X)}</button>
    </div>
    <div class="ks-drawer-body">
      <div class="mini-list">${['Trip plans', 'Garden', 'Reading list', 'Ideas'].map((t) => html`<div class="mini-hstack">${ki(Folder)} ${t}</div>`)}</div>
    </div>
    <div class="ks-drawer-foot"><button class="mini-btn mini-w-100">${ki(Download)} Download all</button></div>
  </mini-drawer>
  <mini-toast></mini-toast>
  <mini-dialog></mini-dialog>`

const app = document.getElementById('app') as HTMLElement
effect(() => render(view(), app))
