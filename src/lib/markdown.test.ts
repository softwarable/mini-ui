import { describe, expect, it } from 'vitest'
import { parseMarkdown, renderInline, renderMarkdown, toggleTask } from './markdown'

describe('renderMarkdown', () => {
  it('keeps each line, and leaves a gap for a blank one', () => {
    expect(renderMarkdown('one\ntwo\n\nthree')).toBe(
      '<div>one</div><div>two</div><div class="md-gap"></div><div>three</div>',
    )
  })

  it('renders lists, checklists, quotes and rules', () => {
    expect(renderMarkdown('- a\n- [x] b\n1. c\n> d\n---')).toBe(
      '<ul><li>a</li><li class="md-task done"><span class="mdchk" data-line="1"></span><span>b</span></li></ul>' +
        '<ol><li>c</li></ol><div class="md-quote">d</div><hr>',
    )
  })

  it('renders headings and code blocks', () => {
    expect(renderMarkdown('# Title\n### Small')).toBe('<h1>Title</h1><h3>Small</h3>')
    expect(renderMarkdown('```ts\nconst a = <b>\n\n**not bold**\n```\nafter')).toBe(
      '<pre><code class="language-ts">const a = &lt;b&gt;\n\n**not bold**</code></pre><div>after</div>',
    )
    expect(renderMarkdown('```\nunclosed')).toBe('<pre><code>unclosed</code></pre>')
  })

  it('shows a format that is off as plain text', () => {
    expect(renderMarkdown('# Title', { headings: false })).toBe('<div># Title</div>')
    expect(renderMarkdown('```\nx\n```', { codeBlocks: false })).toBe('<div>```</div><div>x</div><div>```</div>')
    expect(renderMarkdown('- a\n1. b', { lists: false })).toBe('<div>- a</div><div>1. b</div>')
    expect(renderMarkdown('- [ ] a\n[x] b', { tasks: false })).toBe('<ul><li>[ ] a</li></ul><div>[x] b</div>')
    expect(renderMarkdown('> a', { quotes: false })).toBe('<div>&gt; a</div>')
    expect(renderMarkdown('***', { rules: false })).toBe('<div>***</div>')
  })
})

describe('renderInline', () => {
  it('renders emphasis, code, links and pictures', () => {
    expect(renderInline('**b** *i* ~~s~~ `c`')).toBe('<strong>b</strong> <em>i</em> <del>s</del> <code>c</code>')
    expect(renderInline('[x](https://a.b) https://c.d.')).toBe(
      '<a href="https://a.b" target="_blank" rel="noopener noreferrer">x</a> ' +
        '<a href="https://c.d" target="_blank" rel="noopener noreferrer">https://c.d</a>.',
    )
    expect(renderInline('![cat](https://a.b/c.png)')).toContain('<img class="md-img" src="https://a.b/c.png" alt="cat"')
  })

  it('leaves each inline format as typed when it is off', () => {
    const off = (k: string) => ({ [k]: false })
    expect(renderInline('**b**', off('bold'))).toBe('**b**')
    expect(renderInline('*i*', off('italic'))).toBe('*i*')
    expect(renderInline('~~s~~', off('strike'))).toBe('~~s~~')
    expect(renderInline('`c`', off('code'))).toBe('`c`')
    expect(renderInline('[x](https://a.b)', { links: false, autolinks: false })).toBe('[x](https://a.b)')
    expect(renderInline('see https://a.b', off('autolinks'))).toBe('see https://a.b')
    expect(renderInline('![c](https://a.b/c.png)', { images: false, links: false, autolinks: false })).toBe(
      '![c](https://a.b/c.png)',
    )
  })

  it('never lets HTML or unsafe addresses through', () => {
    expect(renderInline('<img src=x onerror=alert(1)>')).toBe('&lt;img src=x onerror=alert(1)&gt;')
    expect(renderInline('[x](javascript:alert(1))')).not.toContain('href')
    expect(renderInline('![x](data:image/png;base64,AA)')).not.toContain('<img')
    expect(renderInline('[x](https://a.b/"onmouseover="y)')).not.toContain('"onmouseover')
    expect(renderInline('`<b>`')).toBe('<code>&lt;b&gt;</code>')
  })
})

describe('parseMarkdown', () => {
  it('gives the blocks of a note, with their source lines', () => {
    expect(parseMarkdown('# Plan\n- [ ] book\n- [x] pack\n- note\n\n> later')).toEqual([
      { type: 'heading', level: 1, text: 'Plan', line: 0 },
      {
        type: 'list',
        ordered: false,
        items: [
          { text: 'book', line: 1, task: { done: false } },
          { text: 'pack', line: 2, task: { done: true } },
          { text: 'note', line: 3 },
        ],
      },
      { type: 'gap', line: 4 },
      { type: 'quote', text: 'later', line: 5 },
    ])
  })

  it('starts a new list when bullets and numbers alternate', () => {
    const lists = parseMarkdown('- a\n1. b\n- c').filter((b) => b.type === 'list')
    expect(lists.map((l) => l.type === 'list' && l.ordered)).toEqual([false, true, false])
  })
})

describe('toggleTask', () => {
  it('ticks and unticks the item on a line', () => {
    expect(toggleTask('a\n- [ ] b', 1)).toBe('a\n- [x] b')
    expect(toggleTask('- [X] b', 0)).toBe('- [ ] b')
    expect(toggleTask('  [ ] bare', 0)).toBe('  [x] bare')
  })

  it('gives null when the line is not a checklist item', () => {
    expect(toggleTask('plain', 0)).toBeNull()
    expect(toggleTask('- [ ] a', 3)).toBeNull()
  })
})
