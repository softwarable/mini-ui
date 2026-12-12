import { describe, expect, it } from 'vitest'
import { cleanHTML, fromMarkdown, safeURL, toHTML, toMarkdown } from './editor-format'

const box = (html: string) => {
  const el = document.createElement('div')
  el.innerHTML = html
  return el
}
/** markdown → editor → markdown */
const round = (md: string) => toMarkdown(box(fromMarkdown(md)))

describe('cleanHTML', () => {
  it('keeps what the editor supports and drops the rest', () => {
    expect(toHTML('<p>a <b>b</b> <i>c</i> <del>d</del> <u>e</u> <code>f</code></p>')).toBe(
      '<p>a <strong>b</strong> <em>c</em> <s>d</s> <u>e</u> <code>f</code></p>',
    )
    expect(toHTML('<script>alert(1)</script><style>p{}</style><p onclick="x()">hi</p>')).toBe('<p>hi</p>')
    expect(toHTML('<p><span style="font-weight:700">bold</span> <font color=red>red</font></p>')).toBe(
      '<p><strong>bold</strong> red</p>',
    )
    expect(toHTML('<h5>Small</h5><div>row</div>')).toBe('<h3>Small</h3><p>row</p>')
  })

  it('keeps links and pictures only with safe addresses', () => {
    expect(
      toHTML('<p><a href="javascript:alert(1)">x</a> <a href="https://a.b/c">y</a> <a href="mailto:a@b.c">z</a></p>'),
    ).toBe('<p>x <a href="https://a.b/c">y</a> <a href="mailto:a@b.c">z</a></p>')
    expect(
      toHTML('<p><img src="data:image/png;base64,AAA"><img src="https://a.b/p.png" alt="P" onerror="x()"></p>'),
    ).toBe('<p><img src="https://a.b/p.png" alt="P" referrerpolicy="no-referrer"></p>')
    expect(safeURL('mailto:a@b.c')).toBe('')
    expect(safeURL('mailto:a@b.c', true)).toBe('mailto:a@b.c')
  })

  it('keeps checkboxes only in a checklist', () => {
    expect(toHTML('<p><input type="checkbox"> loose</p>')).toBe('<p> loose</p>')
    expect(toHTML('<ul data-checklist><li><input type="checkbox" checked>done</li></ul>')).toBe(
      '<ul data-checklist=""><li><input type="checkbox" checked="">done</li></ul>',
    )
  })

  it('gathers loose text into paragraphs, and is never empty', () => {
    expect(toHTML('loose <b>text</b><p>block</p>')).toBe('<p>loose <strong>text</strong></p><p>block</p>')
    expect(toHTML('')).toBe('<p><br></p>')
    expect(cleanHTML('   ').childNodes.length).toBe(1)
  })
})

describe('markdown', () => {
  it('reads a note into editor HTML', () => {
    const html = fromMarkdown('# Plan\n**Agenda** and _notes_\n- [x] owners\n- [ ] dates\n1. one\n> quoted\n\nend')
    expect(html).toBe(
      '<h1>Plan</h1><p><strong>Agenda</strong> and <em>notes</em></p>' +
        '<ul data-checklist=""><li><input type="checkbox" checked="">owners</li><li><input type="checkbox">dates</li></ul>' +
        '<ol><li>one</li></ol><blockquote>quoted</blockquote><p><br></p><p>end</p>',
    )
  })

  it('writes a note back the way it was stored', () => {
    for (const md of [
      'Tower Defense game\n- [ ] gameplay/level design',
      '**bold** _italic_ ~~gone~~ `code`',
      'See [the brief](https://example.com/b) and https://example.com/',
      '![a picture](https://example.com/p.png)',
      '# One\n## Two\n### Three',
      '- a\n- b\n\n1. first\n2. second',
      '> quoted\n> again',
      '```\nconst x = 1\n  indented\n```',
      'line one\n\nafter a gap',
    ])
      expect(round(md)).toBe(md)
  })

  it('writes what the editor made: line breaks as lines, marks outside the spaces, no underline', () => {
    expect(toMarkdown(box('<p>a<br>b</p><p><strong>bold </strong>text <u>under</u></p>'))).toBe(
      'a\nb\n**bold** text under',
    )
    expect(toMarkdown(box('<ul><li>a<ul><li>b</li></ul></li></ul>'))).toBe('- a\n  - b')
    expect(toMarkdown(box('<p><br></p><p>x</p><p><br></p>'))).toBe('\nx')
  })
})
