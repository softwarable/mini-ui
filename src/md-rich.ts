// The rich engine for <mini-md-editor>: a flush rich editor (rich-editor.ts) kept as markdown, formatted as you type, with the notes
// toolbar. Loaded the first time a markdown note is edited (md-editor.ts imports it on demand), so a page of notes carries
// no editor until one is edited.
//
// The note's keys come first (Enter or ⌘Enter finishes, Esc cancels, Backspace in an empty note or Up at its start
// leaves), then the editor's. Shift+Enter (or Enter with enter="newline") is a new paragraph or list item, the list
// carried on; in an empty checklist item it ends the list.
import { define } from 'mini'
import { RichEditor } from './rich-editor'
import type { MdEngine, MdEngineOptions } from './md-engine'

/** The rich editor inside <mini-md-editor> (in its shadow root): rich-editor.ts, kept as markdown. */
class MdRich extends RichEditor {}
define('mini-md-rich', MdRich)

export interface RichOptions {
  /** Where the toolbar goes: floating above (top, default) or below (bottom) the anchor, docked in the note, none. */
  toolbar?: 'top' | 'bottom' | 'docked' | 'none'
  /** What a floating toolbar sits against: a selector for an element around the note, across shadow roots. */
  anchor?: string
  /** Commands left out of the toolbar, space-separated (the rich editor's omit). */
  omit?: string
}

export function richEngine(r: RichOptions = {}): () => MdEngine {
  return () => {
    let ed: RichEditor | null = null
    let o: MdEngineOptions | null = null
    const onInput = (e: Event) => {
      e.stopPropagation() // the note sends its own input event
      o?.onInput((e as CustomEvent<{ value: string }>).detail.value)
    }
    const swallow = (e: Event) => e.stopPropagation() // the note decides when it commits
    const key = (e: KeyboardEvent) => {
      if (!ed || !o) return
      if (e.key === 'Escape' && ed.dialogOpen) return // closes the dialog
      if (o.onKey(e)) return
      if (e.isComposing || e.keyCode === 229) return
      if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        // the note didn't take it (Shift+Enter, or Enter in a note whose Enter is a new line): a new paragraph
        e.preventDefault()
        e.stopPropagation()
        ed.newline()
      }
    }
    const out = (e: FocusEvent) => {
      if (!ed) return
      const to = e.relatedTarget as Node | null
      // focus moving inside the editor (its toolbar, its dialog) isn't leaving the note
      if (to && (to === ed || ed.contains(to) || ed.shadowRoot?.contains(to))) return
      queueMicrotask(() => {
        if (ed && !ed.shadowRoot?.activeElement && !ed.dialogOpen) o?.onBlur(e)
      })
    }
    return {
      mount(host, opts) {
        o = opts
        ed = document.createElement('mini-md-rich') as RichEditor
        ed.flush = true
        ed.format = 'markdown'
        ed.tools = 'notes'
        ed.toolbar = r.toolbar ?? 'top'
        ed.anchor = r.anchor ?? ''
        ed.omit = r.omit ?? ''
        ed.placeholder = opts.placeholder
        ed.label = opts.placeholder
        ed.value = opts.value
        ed.addEventListener('input', onInput)
        ed.addEventListener('commit', swallow)
        ed.addEventListener('keydown', key, true) // capture: the note's keys before the editor's
        ed.addEventListener('focusout', out)
        host.replaceChildren(ed)
        const at = opts.select
        // focus once it has drawn (connected, then its first render)
        queueMicrotask(() => ed?.focusText(at === 'all' ? 'all' : at === 'start' ? 'start' : 'end'))
      },
      value: () => ed?.text ?? o?.value ?? '',
      focus: (at = 'end') => ed?.focusText(at),
      run: () => {}, // the editor has its own toolbar
      atStart: () => !!ed?.atStart(),
      destroy() {
        ed?.removeEventListener('input', onInput)
        ed?.removeEventListener('commit', swallow)
        ed?.removeEventListener('keydown', key, true)
        ed?.removeEventListener('focusout', out)
        ed?.remove()
        ed = null
        o = null
      },
    }
  }
}
