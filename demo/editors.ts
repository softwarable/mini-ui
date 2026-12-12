// The demo's <mini-editor> section: a note (flush, kept as markdown, the toolbar where you choose) and a
// document (framed, the full toolbar, kept as HTML, with its source and a word count).
import '../src/editor'
import { html, signal } from 'mini'

type Section = (id: string, title: string, intro: unknown, body: unknown) => unknown
type Demo = (title: string, names: string, body: unknown, note?: unknown) => unknown
const detail = <T>(e: Event) => (e as CustomEvent<T>).detail

const note = signal('Tower Defense game\n**Levels** first, then _waves_.\n- [x] gameplay\n- [ ] level design')
const place = signal<'top' | 'bottom' | 'docked' | 'none'>('top')
const doc = signal(`<h1>Workshop notes</h1>
<p>The goal is to turn a <em>rough idea</em> into something the team can try by Friday.</p>
<blockquote>Start with the smallest version that teaches us something.</blockquote>
<h2>Before the session</h2>
<ul data-checklist><li><input type="checkbox" checked>Pick a problem to explore</li><li><input type="checkbox">Share the outline with the team</li></ul>
<p>See <a href="https://example.com/brief">the brief</a>.</p>`)
const docOut = signal('')

export function editorSection(section: Section, demo: Demo) {
  return section(
    'mini-editor',
    '<mini-editor>',
    'Rich text, formatted as you type: a note (flush, a small toolbar, kept as markdown) or a document (framed, more tools, kept as HTML). Started from the draftkit prototype.',
    html`${demo(
      'A note',
      'flush · format="markdown" · toolbar="top|bottom|docked|none" · anchor',
      html`<div class="mini-vstack mini-gap-3">
        <div class="mini-seg" role="group" aria-label="Toolbar">
          ${(['top', 'bottom', 'docked', 'none'] as const).map(
            (p) =>
              html`<button aria-pressed=${String(place.value === p)} @click=${() => (place.value = p)}>${p}</button>`,
          )}
        </div>
        <div class="ks-note-card">
          <div class="ks-note-title">A puzzle game</div>
          <mini-editor
            flush
            format="markdown"
            toolbar=${place.value}
            anchor=".ks-note-card"
            placeholder="Add a note…"
            .value=${note.value}
            @input=${(e: Event) => (note.value = detail<{ value: string }>(e).value)}
          ></mini-editor>
        </div>
        <pre class="ks-note-md">${note.value}</pre>
      </div>`,
      'Click into the note: the toolbar floats above its card (anchor), or below, or sits in the note. What the note stores is under it, live: markdown, one line a block.',
    )}
    ${demo(
      'A document',
      'tools="full" · source · count',
      html`<mini-editor
        tools="full"
        source
        count
        .value=${doc.value}
        @input=${(e: Event) => (docOut.value = detail<{ value: string }>(e).value)}
        @commit=${(e: Event) => (doc.value = detail<{ value: string }>(e).value)}
      ></mini-editor>`,
      html`Kept as HTML (only what it supports: links and pictures with http(s) addresses). Edit HTML shows the source. ⌘K adds a link. ${docOut.value ? html`<span class="ks-out">${docOut.value.length} characters of HTML</span>` : null}`,
    )}`,
  )
}
