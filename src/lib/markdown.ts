// Markdown for notes: a small, safe subset. No raw HTML ever gets through: text is escaped, and links and images
// only take http(s) (links also mailto) addresses. Each line is its own block, so line breaks are kept as typed
// (like GitHub comments); a blank line leaves a gap. App shortcuts (#tags, @dates) are not markdown: see shortcuts.

/** Formats to understand. All on by default; a format that's off is shown as plain text. */
export interface MarkdownOptions {
  /** `# Title` … `###### Title` */
  headings?: boolean
  /** Lines between ``` fences, shown as written */
  codeBlocks?: boolean
  /** `- item`, `* item`, `+ item`, `1. item`, `1) item` */
  lists?: boolean
  /** `- [ ] to do`, `- [x] done`; also without the bullet: `[ ] to do` */
  tasks?: boolean
  /** `> quoted` */
  quotes?: boolean
  /** `---` or `***` on a line of its own */
  rules?: boolean
  /** `**bold**`, `__bold__` */
  bold?: boolean
  /** `*italic*`, `_italic_` */
  italic?: boolean
  /** `~~struck~~` */
  strike?: boolean
  /** `` `code` `` */
  code?: boolean
  /** `[text](https://…)` and `[text](mailto:…)` */
  links?: boolean
  /** Bare `https://…` addresses become links */
  autolinks?: boolean
  /** `![description](https://…)`: a picture from the web; nothing is uploaded or stored */
  images?: boolean
}

export interface ListItem {
  /** The item's text (markdown inside it is still to render). */
  text: string
  /** 0-based line in the source: where toggleTask() finds it. */
  line: number
  /** A checklist item: `done` when ticked. */
  task?: { done: boolean }
}

export type Block =
  | { type: 'text'; text: string; line: number }
  | { type: 'gap'; line: number }
  | { type: 'heading'; level: number; text: string; line: number }
  | { type: 'list'; ordered: boolean; items: ListItem[] }
  | { type: 'quote'; text: string; line: number }
  | { type: 'rule'; line: number }
  | { type: 'code'; lang: string; text: string; line: number }

type Options = Required<MarkdownOptions>
const ALL: Options = {
  headings: true,
  codeBlocks: true,
  lists: true,
  tasks: true,
  quotes: true,
  rules: true,
  bold: true,
  italic: true,
  strike: true,
  code: true,
  links: true,
  autolinks: true,
  images: true,
}
const withDefaults = (o: MarkdownOptions = {}): Options => ({ ...ALL, ...o })

const TASK = /^\s*(?:[-*+]\s+)?\[( |x|X)\](?:\s(.*))?$/
const BULLET = /^\s*[-*+]\s+(.*)$/
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/
const HEADING = /^(#{1,6})\s+(.*)$/
const QUOTE = /^>\s?(.*)$/
const RULE = /^\s*(-{3,}|\*{3,})\s*$/
const FENCE = /^\s*```\s*([\w+-]*)\s*$/

/** The blocks of a note, in order. */
export function parseMarkdown(src: string, options?: MarkdownOptions): Block[] {
  const o = withDefaults(options)
  const blocks: Block[] = []
  const lines = src.split('\n')
  let list: Extract<Block, { type: 'list' }> | null = null
  const addItem = (ordered: boolean, item: ListItem) => {
    if (!list || list.ordered !== ordered) {
      list = { type: 'list', ordered, items: [] }
      blocks.push(list)
    }
    list.items.push(item)
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const task = o.tasks ? line.match(TASK) : null
    if (task) {
      addItem(false, { text: task[2] || '', line: i, task: { done: task[1] !== ' ' } })
      continue
    }
    const bullet = o.lists ? line.match(BULLET) : null
    if (bullet) {
      addItem(false, { text: bullet[1], line: i })
      continue
    }
    const numbered = o.lists ? line.match(NUMBERED) : null
    if (numbered) {
      addItem(true, { text: numbered[1], line: i })
      continue
    }
    list = null
    const fence = o.codeBlocks ? line.match(FENCE) : null
    if (fence) {
      let end = i + 1
      while (end < lines.length && !FENCE.test(lines[end])) end++
      blocks.push({ type: 'code', lang: fence[1], text: lines.slice(i + 1, end).join('\n'), line: i })
      i = end // the closing fence (or the end, when there's none)
      continue
    }
    const heading = o.headings ? line.match(HEADING) : null
    const quote = !heading && o.quotes ? line.match(QUOTE) : null
    if (heading) blocks.push({ type: 'heading', level: heading[1].length, text: heading[2], line: i })
    else if (quote) blocks.push({ type: 'quote', text: quote[1], line: i })
    else if (o.rules && RULE.test(line)) blocks.push({ type: 'rule', line: i })
    else if (!line.trim()) blocks.push({ type: 'gap', line: i })
    else blocks.push({ type: 'text', text: line, line: i })
  }
  return blocks
}

/** Text made safe to put in HTML (also inside a double-quoted attribute). */
export const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const LINK_ATTRS = 'target="_blank" rel="noopener noreferrer"'

/** One line of text with its inline markdown (emphasis, code, links, images) as safe HTML. */
export function renderInline(src: string, options?: MarkdownOptions): string {
  const o = withDefaults(options)
  const stash: string[] = []
  const keep = (h: string) => `\u0000${stash.push(h) - 1}\u0000`
  let s = escapeHtml(src)
  if (o.code) s = s.replace(/`([^`]+)`/g, (_m, c: string) => keep(`<code>${c}</code>`))
  if (o.images)
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_m, t: string, u: string) =>
      /^https?:/i.test(u.replace(/&amp;/g, '&'))
        ? keep(
            `<img class="md-img" src="${u}" alt="${t}" loading="lazy" decoding="async" referrerpolicy="no-referrer" draggable="false">`,
          )
        : t,
    )
  if (o.links)
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, t: string, u: string) =>
      /^(https?:|mailto:)/i.test(u.replace(/&amp;/g, '&')) ? keep(`<a href="${u}" ${LINK_ATTRS}>${t}</a>`) : t,
    )
  if (o.autolinks)
    s = s.replace(
      /(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?'"])/g,
      (_m, pre: string, u: string) => pre + keep(`<a href="${u}" ${LINK_ATTRS}>${u}</a>`),
    )
  if (o.bold)
    s = s.replace(/\*\*(?=\S)(.+?)\*\*/g, '<strong>$1</strong>').replace(/__(?=\S)(.+?)__/g, '<strong>$1</strong>')
  if (o.italic)
    s = s
      .replace(/(^|[^*\w])\*(?=\S)([^*]+?)\*(?!\*)/g, '$1<em>$2</em>')
      .replace(/(^|[^_\w])_(?=\S)([^_]+?)_(?![_\w])/g, '$1<em>$2</em>')
  if (o.strike) s = s.replace(/~~(?=\S)(.+?)~~/g, '<del>$1</del>')
  // biome-ignore lint/suspicious/noControlCharactersInRegex: \u0000 marks where stashed HTML goes back in
  return s.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => stash[+i])
}

/**
 * A note as safe HTML. Classes for styling: `md-gap` (blank line), `md-quote`, `md-task` (+ `done`) on checklist
 * items, `mdchk` on the checkbox (its `data-line` is the source line, for toggleTask), `md-img` on pictures.
 */
export function renderMarkdown(src: string, options?: MarkdownOptions): string {
  const inline = (t: string) => renderInline(t, options)
  let html = ''
  for (const b of parseMarkdown(src, options)) {
    if (b.type === 'list') {
      const tag = b.ordered ? 'ol' : 'ul'
      html += `<${tag}>`
      for (const it of b.items)
        html += it.task
          ? `<li class="md-task${it.task.done ? ' done' : ''}"><span class="mdchk" data-line="${it.line}"></span><span>${inline(it.text)}</span></li>`
          : `<li>${inline(it.text)}</li>`
      html += `</${tag}>`
    } else if (b.type === 'text') html += `<div>${inline(b.text)}</div>`
    else if (b.type === 'gap') html += '<div class="md-gap"></div>'
    else if (b.type === 'quote') html += `<div class="md-quote">${inline(b.text)}</div>`
    else if (b.type === 'rule') html += '<hr>'
    else if (b.type === 'heading') html += `<h${b.level}>${inline(b.text)}</h${b.level}>`
    else if (b.type === 'code')
      html += `<pre><code${b.lang ? ` class="language-${b.lang}"` : ''}>${escapeHtml(b.text)}</code></pre>`
  }
  return html
}

/** The note with the checklist item on `line` ticked or unticked, or null when that line isn't one. */
export function toggleTask(src: string, line: number): string | null {
  const lines = src.split('\n')
  if (lines[line] == null) return null
  const next = lines[line].replace(/^(\s*(?:[-*+]\s+)?\[)( |x|X)(\])/, (_m, a, b, c) => a + (b === ' ' ? 'x' : ' ') + c)
  if (next === lines[line]) return null
  lines[line] = next
  return lines.join('\n')
}
