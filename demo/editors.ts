// The demo's <mini-html-editor> section: a document (framed, the full toolbar, kept as HTML, with its source and a word
// count).
import '../src/html-editor'
import { html, signal } from 'mini'

type Section = (id: string, title: string, intro: unknown, body: unknown) => unknown
type Demo = (title: string, names: string, body: unknown, note?: unknown) => unknown
const detail = <T>(e: Event) => (e as CustomEvent<T>).detail

const doc = signal(`<h1>Workshop notes</h1>
<p>The goal is to turn a <em>rough idea</em> into something the team can try by Friday.</p>
<blockquote>Start with the smallest version that teaches us something.</blockquote>
<h2>Before the session</h2>
<ul data-checklist><li><input type="checkbox" checked>Pick a problem to explore</li><li><input type="checkbox">Share the outline with the team</li></ul>
<p>See <a href="https://example.com/brief">the brief</a>.</p>`)
const docOut = signal('')

export function htmlEditorSection(section: Section, demo: Demo) {
  return section(
    'mini-html-editor',
    '<mini-html-editor>',
    'An HTML document, edited as formatted text: framed, with a toolbar, its source and a word count. Pasted HTML is cleaned.',
    demo(
      'A document',
      'tools="full" · source · count',
      html`<mini-html-editor
        tools="full"
        source
        count
        .value=${doc.value}
        @input=${(e: Event) => (docOut.value = detail<{ value: string }>(e).value)}
        @commit=${(e: Event) => (doc.value = detail<{ value: string }>(e).value)}
      ></mini-html-editor>`,
      html`Kept as HTML (only what it supports: links and pictures with http(s) addresses). Edit HTML shows the source. ⌘K adds a link. ${docOut.value ? html`<span class="ks-out">${docOut.value.length} characters of HTML</span>` : null}`,
    ),
  )
}
