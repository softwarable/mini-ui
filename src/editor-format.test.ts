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
    // the space left at the block's start isn't drawn, so it goes too
    expect(toHTML('<p><input type="checkbox"> loose</p>')).toBe('<p>loose</p>')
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

describe('the source view (toHTML pretty)', () => {
  const doc = [
    '<h2>Plan</h2>',
    '<p>Some <strong>bold</strong> text and&nbsp;a no-break space.</p>',
    '<ul><li>One</li><li>Two<ul><li>Two a</li><li>Two b<ul><li>deep</li></ul></li></ul></li></ul>',
    '<ul data-checklist=""><li><input type="checkbox" checked="">done</li><li><input type="checkbox">to do</li></ul>',
    '<blockquote><p>A quote</p><p>in two paragraphs</p></blockquote>',
    '<pre>  indented\n    code\n</pre>',
    '<p style="text-align: center;">centred</p>',
  ].join('')

  it('puts each block on a line, and indents the blocks inside a block', () => {
    expect(toHTML('<ul><li>One</li><li>Two<ul><li>Two a</li></ul></li></ul><p>after</p>', true)).toBe(
      [
        '<ul>',
        '  <li>One</li>',
        '  <li>',
        '    Two',
        '    <ul>',
        '      <li>Two a</li>',
        '    </ul>',
        '  </li>',
        '</ul>',
        '<p>after</p>',
      ].join('\n'),
    )
  })

  it('leaves a <pre> as it is', () => {
    expect(toHTML('<pre>  a\n    b</pre>', true)).toBe('<pre>  a\n    b</pre>')
  })

  it('reads back as the HTML it came from: opening the source view changes nothing', () => {
    const kept = toHTML(doc)
    expect(toHTML(toHTML(doc, true))).toBe(kept)
    expect(toHTML(toHTML(kept, true), true)).toBe(toHTML(kept, true))
    expect(kept).toContain('and&nbsp;a no-break space') // a no-break space is content
    expect(kept).toContain('<pre>  indented\n    code\n</pre>')
  })

  it('takes out the whitespace at blocks’ edges, which a browser doesn’t draw, from what it loads', () => {
    expect(toHTML('<ul>\n  <li>\n    a\n  </li>\n</ul>\n\n<p> b </p>')).toBe('<ul><li>a</li></ul><p>b</p>')
    expect(toHTML('<p>a <em>b</em> c</p>')).toBe('<p>a <em>b</em> c</p>') // inside text, spaces stay
  })
})
