// What the rich editor (rich-editor.ts) keeps: limited, safe HTML (the editing surface), read from and written to HTML or markdown.
//
// HTML in (a value, a paste, the source view) goes through cleanHTML: only the tags and attributes below survive;
// links and pictures only with http(s) (links also mailto) addresses; everything else is unwrapped or dropped.
// Markdown in goes through lib/markdown.ts's parser (the notes' own), and back out with toMarkdown, which writes the same
// subset: each line its own block, as notes are stored.

import { parseMarkdown, renderInline } from './lib/markdown'

const ALLOWED = new Set([
  'p',
  'h1',
  'h2',
  'h3',
  'blockquote',
  'pre',
  'code',
  'ul',
  'ol',
  'li',
  'br',
  'strong',
  'em',
  'u',
  's',
  'a',
  'img',
  'span',
  'input',
])
const DROPPED = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'svg',
  'math',
  'template',
  'noscript',
  'link',
  'meta',
  'textarea',
  'select',
  'button',
  'form',
])
export const BLOCKS = new Set(['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre', 'ul', 'ol', 'li'])
const RENAMED: Record<string, string> = {
  b: 'strong',
  i: 'em',
  strike: 's',
  del: 's',
  div: 'p',
  h4: 'h3',
  h5: 'h3',
  h6: 'h3',
}
const ALIGN = new Set(['left', 'center', 'right'])
export const CHECKLIST = 'ul[data-checklist]'

/** A safe address, or '' (http and https; mailto too for links). */
export function safeURL(value: string | null | undefined, mail = false): string {
  try {
    const url = new URL(value ?? '')
    if (url.protocol === 'https:' || url.protocol === 'http:' || (mail && url.protocol === 'mailto:')) return url.href
  } catch {}
  return ''
}

/** A document no script runs in, for building and cleaning. */
const inert = () => document.implementation.createHTMLDocument('')

/** Bold, italic, underline or struck written as styles (pasted from other editors) as tags. */
function marksFromStyle(source: Element, content: DocumentFragment | Node, doc: Document): Node {
  const style = (source as HTMLElement).style
  if (!style) return content
  const marks: string[] = []
  if (style.fontWeight === 'bold' || Number(style.fontWeight) >= 600) marks.push('strong')
  if (style.fontStyle === 'italic' || style.fontStyle === 'oblique') marks.push('em')
  const deco = style.textDecorationLine || style.textDecoration || ''
  if (deco.includes('underline')) marks.push('u')
  if (deco.includes('line-through')) marks.push('s')
  let out: Node = content
  for (const m of marks) {
    const w = doc.createElement(m)
    w.append(out)
    out = w
  }
  return out
}

function clean(node: Node, doc: Document): Node | null {
  if (node.nodeType === Node.TEXT_NODE) return doc.createTextNode((node as Text).data)
  if (node.nodeType !== Node.ELEMENT_NODE) return null
  const el = node as Element
  const name = el.localName
  if (DROPPED.has(name)) return null
  const tag = RENAMED[name] ?? name
  let kids: DocumentFragment | Node = doc.createDocumentFragment()
  for (const c of el.childNodes) {
    const k = clean(c, doc)
    if (k) (kids as DocumentFragment).append(k)
  }
  if (kids.childNodes.length) kids = marksFromStyle(el, kids, doc)
  if (!ALLOWED.has(tag) || tag === 'span') return kids
  const out = doc.createElement(tag)
  if (tag === 'a') {
    const href = safeURL(el.getAttribute('href'), true)
    if (!href) return kids
    out.setAttribute('href', href)
  }
  if (tag === 'img') {
    const src = safeURL(el.getAttribute('src'))
    if (!src) return null
    out.setAttribute('src', src)
    out.setAttribute('alt', el.getAttribute('alt') ?? '')
    out.setAttribute('referrerpolicy', 'no-referrer')
  }
  if (tag === 'input') {
    if ((el as HTMLInputElement).type !== 'checkbox' || !el.matches(`${CHECKLIST} > li > input`)) return null
    out.setAttribute('type', 'checkbox')
    if (el.hasAttribute('checked') || (el as HTMLInputElement).checked) out.setAttribute('checked', '')
  }
  if (tag === 'ul' && el.hasAttribute('data-checklist')) out.setAttribute('data-checklist', '')
  const align = (el as HTMLElement).style?.textAlign || el.getAttribute('align')
  if (BLOCKS.has(tag) && align && ALIGN.has(align) && align !== 'left') (out as HTMLElement).style.textAlign = align
  out.append(kids)
  return out
}

/** Loose inline content at the top gathered into paragraphs; never empty. */
function blocksOnly(frag: DocumentFragment, doc: Document): DocumentFragment {
  const out = doc.createDocumentFragment()
  let p: HTMLElement | null = null
  for (const n of [...frag.childNodes]) {
    if (n.nodeType === Node.ELEMENT_NODE && BLOCKS.has((n as Element).localName)) {
      p = null
      out.append(n)
    } else {
      if (!p && n.nodeType === Node.TEXT_NODE && !(n as Text).data.trim()) continue
      if (!p) {
        p = doc.createElement('p')
        out.append(p)
      }
      p.append(n)
    }
  }
  if (!out.childNodes.length) {
    const empty = doc.createElement('p')
    empty.append(doc.createElement('br'))
    out.append(empty)
  }
  return out
}

const isBlock = (n: Node | null | undefined): boolean =>
  !!n && n.nodeType === Node.ELEMENT_NODE && BLOCKS.has((n as Element).localName)
// spaces, tabs and line breaks, but not a no-break space (&nbsp;), which someone typed on purpose
const EDGE_START = /^[ \t\n\r\f]+/
const EDGE_END = /[ \t\n\r\f]+$/

/** Whitespace at a block's edges taken out: between blocks, and at the start and end of a block's content. A browser
 *  doesn't draw it, and the source view's layout (a line a block, indented) is made of it, so reading the source back
 *  gives the HTML it came from. Never inside <pre>, where whitespace is the content. */
function unindent(parent: Node): void {
  const inBlock = parent.nodeType === Node.DOCUMENT_FRAGMENT_NODE || isBlock(parent)
  for (const n of [...parent.childNodes]) {
    if (n.nodeType === Node.ELEMENT_NODE) {
      if ((n as Element).localName !== 'pre') unindent(n)
      continue
    }
    if (n.nodeType !== Node.TEXT_NODE) continue
    const t = n as Text
    let d = t.data
    if (t.previousSibling ? isBlock(t.previousSibling) : inBlock) d = d.replace(EDGE_START, '')
    if (t.nextSibling ? isBlock(t.nextSibling) : inBlock) d = d.replace(EDGE_END, '')
    if (!d) t.remove()
    else if (d !== t.data) t.data = d
  }
}

/** HTML as the editor keeps it: only what it supports, in blocks. */
export function cleanHTML(html: string): DocumentFragment {
  const doc = inert()
  const src = doc.createElement('template')
  src.innerHTML = html
  const frag = doc.createDocumentFragment()
  for (const c of src.content.childNodes) {
    const k = clean(c, doc)
    if (k) frag.append(k)
  }
  unindent(frag)
  return blocksOnly(frag, doc)
}

/** A node as HTML text. */
const outer = (n: Node): string => {
  const box = (n.ownerDocument ?? document).createElement('div')
  box.append(n.cloneNode(true))
  return box.innerHTML
}

/** A block laid out to read: on a line of its own; one that holds blocks (a list, a nested list, a quote of
 *  paragraphs) opens and closes on lines of their own, what's in it indented a level (two spaces). A run of text and
 *  inline marks between those blocks is a line too. A <pre> stays as it is: its whitespace is the content. */
function layout(el: Element, depth: number): string[] {
  const pad = '  '.repeat(depth)
  if (el.localName === 'pre' || ![...el.childNodes].some(isBlock)) return [pad + el.outerHTML]
  const shell = outer(el.cloneNode(false))
  const close = `</${el.localName}>`
  const lines = [pad + shell.slice(0, shell.length - close.length)]
  let run = ''
  const flush = () => {
    if (run) lines.push(`${pad}  ${run}`)
    run = ''
  }
  for (const k of el.childNodes) {
    if (isBlock(k)) {
      flush()
      lines.push(...layout(k as Element, depth + 1))
    } else run += outer(k)
  }
  flush()
  lines.push(pad + close)
  return lines
}

/** Cleaned HTML as text; `pretty` (the source view): a line a block, the blocks inside a block indented under it. */
export function toHTML(html: string, pretty = false): string {
  const box = inert().createElement('div')
  box.append(cleanHTML(html))
  if (!pretty) return box.innerHTML
  return [...box.children].flatMap((c) => layout(c, 0)).join('\n')
}

// ---- markdown ---------------------------------------------------------------------------------------------------

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** A note's markdown as editor HTML (cleaned). */
export function fromMarkdown(md: string): string {
  const out: string[] = []
  const inline = (t: string) => renderInline(t) || '<br>'
  for (const b of parseMarkdown(md)) {
    if (b.type === 'text') out.push(`<p>${inline(b.text)}</p>`)
    else if (b.type === 'gap') out.push('<p><br></p>')
    else if (b.type === 'heading') out.push(`<h${Math.min(b.level, 3)}>${inline(b.text)}</h${Math.min(b.level, 3)}>`)
    else if (b.type === 'quote') out.push(`<blockquote>${inline(b.text)}</blockquote>`)
    else if (b.type === 'rule') out.push('<p>---</p>')
    else if (b.type === 'code') out.push(`<pre>${esc(b.text)}</pre>`)
    else if (b.type === 'list') {
      // a run of tasks is a checklist, a run of the others a list: a list that mixes them is split
      let run: string[] = []
      let kind = ''
      const flush = () => {
        if (!run.length) return
        out.push(
          kind === 'task'
            ? `<ul data-checklist>${run.join('')}</ul>`
            : kind === 'ol'
              ? `<ol>${run.join('')}</ol>`
              : `<ul>${run.join('')}</ul>`,
        )
        run = []
      }
      for (const it of b.items) {
        const k = it.task ? 'task' : b.ordered ? 'ol' : 'ul'
        if (k !== kind) flush()
        kind = k
        run.push(
          it.task
            ? `<li><input type="checkbox"${it.task.done ? ' checked' : ''}>${renderInline(it.text)}</li>`
            : `<li>${inline(it.text)}</li>`,
        )
      }
      flush()
    }
  }
  return toHTML(out.join(''))
}

/** Inline content as markdown: bold, italic, struck, code, links, pictures; a line break starts a new line. */
function inlineMd(node: Node): string {
  let s = ''
  for (const n of node.childNodes) {
    if (n.nodeType === Node.TEXT_NODE) {
      s += (n as Text).data.replace(/ /g, ' ')
      continue
    }
    if (n.nodeType !== Node.ELEMENT_NODE) continue
    const el = n as Element
    const t = el.localName
    const inner = () => inlineMd(el)
    const wrap = (m: string) => {
      const x = inner()
      // keep the spaces outside the marks: "** bold**" is not bold
      const lead = x.match(/^\s*/)?.[0] ?? ''
      const trail = x.match(/\s*$/)?.[0] ?? ''
      const core = x.trim()
      return core ? `${lead}${m}${core}${m}${trail}` : x
    }
    if (t === 'br') s += '\n'
    else if (t === 'strong' || t === 'b') s += wrap('**')
    else if (t === 'em' || t === 'i') s += wrap('_')
    else if (t === 's' || t === 'del' || t === 'strike') s += wrap('~~')
    else if (t === 'code') s += `\`${el.textContent}\``
    else if (t === 'a') {
      const href = el.getAttribute('href') ?? ''
      const text = inner().trim()
      s += href ? (text && text !== href ? `[${text}](${href})` : href) : text
    } else if (t === 'img') {
      const src = el.getAttribute('src') ?? ''
      if (src) s += `![${el.getAttribute('alt') ?? ''}](${src})`
    } else if (t === 'input') {
      // a checklist's box: written by its list
    } else s += inner() // u, span…: markdown has no underline; the text stays
  }
  return s
}

const lines = (s: string) => s.replace(/\n+$/, '').split('\n')

function blockMd(el: Element, out: string[], depth = 0) {
  const t = el.localName
  const pad = '  '.repeat(depth)
  if (t === 'p' || t === 'div') {
    const text = inlineMd(el)
    if (!text.trim()) out.push('')
    else for (const l of lines(text)) out.push(l)
  } else if (/^h[1-6]$/.test(t)) out.push(`${'#'.repeat(Number(t[1]))} ${inlineMd(el).replace(/\n/g, ' ').trim()}`)
  else if (t === 'blockquote') {
    const inner: string[] = []
    for (const c of el.childNodes) {
      if (c.nodeType === Node.ELEMENT_NODE && BLOCKS.has((c as Element).localName)) blockMd(c as Element, inner)
      else if (c.nodeType === Node.ELEMENT_NODE || (c as Text).data?.trim()) {
        const tmp = document.createElement('span')
        tmp.append(c.cloneNode(true))
        inner.push(...lines(inlineMd(tmp)))
      }
    }
    for (const l of inner.length ? inner : ['']) out.push(`> ${l}`.trimEnd())
  } else if (t === 'pre') out.push('```', ...lines(el.textContent ?? ''), '```')
  else if (t === 'ul' || t === 'ol') {
    const check = el.matches(CHECKLIST)
    let n = 0
    for (const li of el.children) {
      if (li.localName !== 'li') continue
      n++
      const box = li.querySelector(':scope > input[type="checkbox"]') as HTMLInputElement | null
      const mark = check
        ? `- [${box?.checked || box?.hasAttribute('checked') ? 'x' : ' '}] `
        : t === 'ol'
          ? `${n}. `
          : '- '
      const text = document.createElement('span')
      const nested: Element[] = []
      for (const c of li.childNodes) {
        if (c.nodeType === Node.ELEMENT_NODE && /^(ul|ol)$/.test((c as Element).localName)) nested.push(c as Element)
        else text.append(c.cloneNode(true))
      }
      out.push(`${pad}${mark}${inlineMd(text).replace(/\n/g, ' ').trim()}`)
      for (const l of nested) blockMd(l, out, depth + 1)
    }
  }
}

/** RichEditor content as a note's markdown: each block a line (or a few), as notes are stored. */
export function toMarkdown(root: ParentNode): string {
  const out: string[] = []
  for (const c of root.children) blockMd(c, out)
  while (out.length && out[out.length - 1] === '') out.pop()
  return out.join('\n')
}

/** RichEditor content in the format it's kept in. */
export const serialize = (root: HTMLElement, format: 'html' | 'markdown'): string =>
  format === 'markdown' ? toMarkdown(root) : toHTML(root.innerHTML)
