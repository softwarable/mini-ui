// The demo's sections for the kit's overlays, navigation, data and feedback parts (css/overlays.css, navigation.css,
// data.css, feedback.css): each used the way an app would, the browser doing the behaviour.
import { Bell, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, Info, Settings, TriangleAlert, X } from 'lucide'
import { html, signal, unsafeHTML } from 'mini'
import { iconSvg } from '../src/icons'
import { pageRange, placeMenu, tabKeys } from '../src/kit'

type Section = (id: string, title: string, intro: unknown, body: unknown) => unknown
type Demo = (title: string, names: string, body: unknown, note?: unknown) => unknown
type IconRef = Parameters<typeof iconSvg>[0]

const ki = (ref: IconRef, cls = 'mini-icon') => unsafeHTML(iconSvg(ref, null).replace('<svg ', `<svg class="${cls}" `))
const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T

const answer = signal('')
const placePop = (e: Event) => placeMenu(e, byId('ks-pop-btn'))

export function overlaySection(section: Section, demo: Demo) {
  return section(
    'overlays',
    'Overlays',
    'The browser’s own dialog and popover, and a tooltip: the top layer, Esc and focus are the browser’s; the kit draws them.',
    html`${demo(
      'Dialog',
      'dialog.mini-dialog · .mini-dialog-head · -body · -foot · .sm .lg · form method="dialog"',
      html`<div class="mini-hstack">
          <button class="mini-btn" @click=${() => byId<HTMLDialogElement>('ks-dialog').showModal()}>Open a dialog</button>
          ${answer.value ? html`<span class="ks-out">Closed with: ${answer.value}</span>` : null}
        </div>
        <dialog
          class="mini-dialog"
          id="ks-dialog"
          aria-labelledby="ks-dialog-title"
          @close=${(e: Event) => (answer.value = (e.target as HTMLDialogElement).returnValue || '(Esc)')}
        >
          <form method="dialog">
            <div class="mini-dialog-head">
              <h2 id="ks-dialog-title">Rename the list</h2>
              <button class="mini-tool" value="close" formnovalidate aria-label="Close">${ki(X)}</button>
            </div>
            <div class="mini-dialog-body mini-vstack">
              <label class="mini-label">Name<input class="mini-field" name="name" value="Reading list" required /></label>
              <p class="mini-hint">Esc, the ×, or a button closes it; the button's value is the dialog's returnValue.</p>
            </div>
            <div class="mini-dialog-foot">
              <button class="mini-btn" value="cancel" formnovalidate>Cancel</button>
              <button class="mini-btn primary" value="save">Save</button>
            </div>
          </form>
        </dialog>`,
      'A form inside with method="dialog" closes it; required fields are checked first (Cancel skips that).',
    )}
    ${demo(
      'Popover',
      '.mini-popover[popover] · popovertarget · placePopover() / placeMenu()',
      html`<button class="mini-btn" id="ks-pop-btn" popovertarget="ks-pop">${ki(Settings)} Display</button>
        <div class="mini-popover" id="ks-pop" popover @beforetoggle=${placePop} @toggle=${placePop}>
          <div class="mini-vstack mini-gap-2" style="width: 220px">
            <strong>Display</strong>
            <label><input type="checkbox" class="mini-switch" checked /> Show done tasks</label>
            <label><input type="checkbox" class="mini-switch" /> Compact rows</label>
          </div>
        </div>`,
      'A panel of the page’s own content at its button: a press outside or Esc closes it.',
    )}
    ${demo(
      'Tooltip',
      '.mini-tip[data-tip] · data-tip-pos="bottom"',
      html`<div class="mini-hstack">
        <button class="mini-tool mini-tip" data-tip="Notifications" aria-label="Notifications">${ki(Bell)}</button>
        <button class="mini-tool mini-tip" data-tip="Settings, below" data-tip-pos="bottom" aria-label="Settings">${ki(Settings)}</button>
        <button class="mini-btn mini-tip" data-tip="A longer tooltip wraps at 240px, so it never runs off as one long line">Long</button>
      </div>`,
      'On hover after a moment, at once on keyboard focus. CSS only: an ancestor’s overflow: hidden cuts it.',
    )}`,
  )
}

const page = signal(5)
const PAGES = 20
const tab = signal<'overview' | 'activity' | 'settings'>('overview')
const TABS = [
  ['overview', 'Overview'],
  ['activity', 'Activity'],
  ['settings', 'Settings'],
] as const

export function navigationSection(section: Section, demo: Demo) {
  return section(
    'navigation',
    'Navigation',
    'Tabs, sections that open and close, and a breadcrumb.',
    html`${demo(
      'Tabs',
      '.mini-tabs[role=tablist] > [role=tab][aria-selected] · tabKeys()',
      html`<div class="mini-tabs" role="tablist" aria-label="Project" @keydown=${tabKeys}>
          ${TABS.map(
            ([id, label]) =>
              html`<button
                role="tab"
                id=${`ks-tab-${id}`}
                aria-controls="ks-tabpanel"
                aria-selected=${String(tab.value === id)}
                tabindex=${tab.value === id ? 0 : -1}
                @click=${() => (tab.value = id)}
              >
                ${label}
              </button>`,
          )}
          <button role="tab" disabled tabindex="-1">Archive</button>
        </div>
        <div id="ks-tabpanel" role="tabpanel" aria-labelledby=${`ks-tab-${tab.value}`} style="padding-top: 12px">
          The ${tab.value} panel.
        </div>`,
      '← → move between the tabs (the disabled one is skipped), Home and End to the ends; Tab goes on to the panel.',
    )}
    ${demo(
      'Tabs between pages',
      'nav.mini-tabs > a[href] · aria-current="page"',
      html`<nav class="mini-tabs" aria-label="Project">
        <a href="#navigation" aria-current="page">Overview</a>
        <a href="#navigation">Deploys</a>
        <a href="#navigation">Settings</a>
      </nav>`,
      'Links to pages of their own look the same as tabs; the page on show is aria-current="page" (no tab roles: they’re links).',
    )}
    ${demo(
      'Sections',
      'details.mini-details > summary · name="…" (one open at a time)',
      html`<div style="max-width: 480px">
        <details class="mini-details" name="ks-faq" open>
          <summary>What is a token?</summary>
          A CSS variable the kit draws with: change one and everything drawn with it follows.
        </details>
        <details class="mini-details" name="ks-faq">
          <summary>Does it work without JavaScript?</summary>
          The CSS does; the components (a menu, a date picker) are JavaScript.
        </details>
        <details class="mini-details" name="ks-faq">
          <summary>Can a page change the look?</summary>
          Yes: its own CSS wins over the kit’s, which is in the mini layer.
        </details>
      </div>`,
      'The browser opens and closes them; the same name lets only one be open.',
    )}
    ${demo(
      'Pagination',
      'ol.mini-pagination · [aria-current="page"] · [aria-disabled] · pageRange(page, total, around?)',
      html`<nav aria-label="Pages">
          <ol class="mini-pagination">
            <li>
              <button aria-label="Previous page" aria-disabled=${String(page.value === 1)} @click=${() => (page.value = Math.max(1, page.value - 1))}>
                ${ki(ChevronLeft)}
              </button>
            </li>
            ${pageRange(page.value, PAGES).map((n) =>
              n === null
                ? html`<li><span>…</span></li>`
                : html`<li>
                    <button aria-current=${n === page.value ? 'page' : null} @click=${() => (page.value = n)}>${n}</button>
                  </li>`,
            )}
            <li>
              <button aria-label="Next page" aria-disabled=${String(page.value === PAGES)} @click=${() => (page.value = Math.min(PAGES, page.value + 1))}>
                ${ki(ChevronRight)}
              </button>
            </li>
          </ol>
        </nav>`,
      html`Page <span class="ks-out">${page.value}</span> of ${PAGES}. As links (href per page) or buttons (the app shows the page); pageRange() picks the numbers, as many whichever page is on show.`,
    )}
    ${demo(
      'Breadcrumb',
      'nav > ol.mini-breadcrumb > li · [aria-current="page"]',
      html`<nav aria-label="Breadcrumb">
        <ol class="mini-breadcrumb">
          <li><a href="#navigation">Projects</a></li>
          <li><a href="#navigation">Website</a></li>
          <li aria-current="page">Settings</li>
        </ol>
      </nav>`,
    )}`,
  )
}

const PEOPLE = [
  ['Ada Lovelace', 'Design', '12', 'AL'],
  ['Grace Hopper', 'Engineering', '128', 'GH'],
  ['Alan Turing', 'Research', '7', 'AT'],
  ['Katherine Johnson', 'Research', '64', 'KJ'],
]

export function dataSection(section: Section, demo: Demo) {
  return section(
    'data',
    'Data',
    'A table, a person, a key.',
    html`${demo(
      'Table',
      'table.mini-table · .striped · .compact · td.num · .mini-table-wrap',
      html`<div class="mini-table-wrap">
        <table class="mini-table striped">
          <thead>
            <tr><th>Name</th><th>Team</th><th class="num">Tasks</th></tr>
          </thead>
          <tbody>
            ${PEOPLE.map(
              ([name, team, n, initials]) =>
                html`<tr>
                  <td><span class="mini-hstack" style="flex-wrap: nowrap"><span class="mini-avatar sm">${initials}</span>${name}</span></td>
                  <td>${team}</td>
                  <td class="num">${n}</td>
                </tr>`,
            )}
          </tbody>
        </table>
      </div>`,
      'Figures line up (tabular numbers) and sit at the end with .num.',
    )}
    ${demo(
      'Avatars and keys',
      '.mini-avatar (.sm .lg; an img, or initials) · kbd.mini-kbd',
      html`<div class="mini-hstack">
        <span class="mini-avatar sm">al</span><span class="mini-avatar">GH</span><span class="mini-avatar lg">AT</span>
        <span class="mini-text-muted">Press <kbd class="mini-kbd">⌘</kbd> <kbd class="mini-kbd">K</kbd> to search</span>
      </div>`,
    )}`,
  )
}

const done = signal(40)

export function feedbackSection(section: Section, demo: Demo) {
  return section(
    'feedback',
    'Feedback',
    'Notes in the page, progress, and what shows while something loads.',
    html`${demo(
      'Alerts',
      '.mini-alert · .accent .ok .warn .danger · .mini-alert-title',
      html`<div class="mini-vstack mini-gap-2" style="max-width: 560px">
        <div class="mini-alert">${ki(Info)}<div>A neutral note.</div></div>
        <div class="mini-alert accent">${ki(Info)}<div><span class="mini-alert-title">Sync is on</span>Changes reach your other devices in a moment.</div></div>
        <div class="mini-alert ok">${ki(CircleCheck)}<div><span class="mini-alert-title">Saved</span>Everything is up to date.</div></div>
        <div class="mini-alert warn">${ki(TriangleAlert)}<div><span class="mini-alert-title">Almost full</span>The browser may clear data it needs room for.</div></div>
        <div class="mini-alert danger" role="alert">${ki(CircleAlert)}<div><span class="mini-alert-title">Couldn’t save</span>Check the connection and try again.</div></div>
      </div>`,
      'A soft fill in the tone; the icon and title carry its colour, the text stays readable.',
    )}
    ${demo(
      'Progress, spinners',
      'progress.mini-progress (value, or none: running) · .mini-spinner (.sm .lg)',
      html`<div class="mini-vstack mini-gap-3" style="max-width: 420px">
        <progress class="mini-progress" .value=${done.value} max="100" aria-label="Upload"></progress>
        <div class="mini-hstack">
          <button class="mini-btn sm" @click=${() => (done.value = Math.max(0, done.value - 20))}>−20</button>
          <button class="mini-btn sm" @click=${() => (done.value = Math.min(100, done.value + 20))}>+20</button>
          <span class="ks-out">${done.value}%</span>
        </div>
        <progress class="mini-progress" aria-label="Loading"></progress>
        <div class="mini-hstack">
          <span class="mini-spinner sm"></span><span class="mini-spinner"></span><span class="mini-spinner lg"></span>
          <span class="mini-hstack" style="gap: 6px"><span class="mini-spinner sm"></span>Loading…</span>
        </div>
      </div>`,
      'With reduced motion they stand still.',
    )}
    ${demo(
      'Skeleton',
      '.mini-skeleton (.text .circle) · aria-busy on what it stands in for',
      html`<div class="mini-card" aria-busy="true" style="max-width: 360px">
        <div class="mini-hstack" style="flex-wrap: nowrap" aria-hidden="true">
          <span class="mini-skeleton circle"></span>
          <div style="flex: 1">
            <span class="mini-skeleton text" style="width: 60%"></span>
            <span class="mini-skeleton text" style="width: 40%"></span>
          </div>
        </div>
        <div aria-hidden="true" style="margin-top: 12px">
          <span class="mini-skeleton text"></span><span class="mini-skeleton text"></span>
          <span class="mini-skeleton text" style="width: 70%"></span>
        </div>
      </div>`,
    )}
    ${demo(
      'A field that won’t do',
      '.mini-field[aria-invalid="true"] · :user-invalid · .mini-err',
      html`<div class="mini-vstack mini-gap-2" style="max-width: 320px">
        <label class="mini-label">Email<input class="mini-field" type="email" value="ada@" aria-invalid="true" /></label>
        <span class="mini-err mini-text-sm">That isn’t an email address yet.</span>
        <label class="mini-label">Required<input class="mini-field" required placeholder="Type, then clear it" /></label>
        <label class="mini-label"
          >Phone <span class="mini-fw-normal">(optional)</span><input class="mini-field" type="tel" /><span class="mini-hint"
            >Only for the delivery.</span
          ></label
        >
      </div>`,
      'aria-invalid is the app’s check; :user-invalid the browser’s, once someone has been in the field.',
    )}`,
  )
}
