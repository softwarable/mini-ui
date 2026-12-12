import { afterEach, describe, expect, it, vi } from 'vitest'
import { closeDialog, confirmDialog, isDialogOpen } from './dialog'
import { hideToast, toast, toastMessage } from './toast'
import './index'

const tick = () => new Promise((r) => setTimeout(r, 0))
const shadow = (tag: string) => {
  const el = document.createElement(tag)
  document.body.appendChild(el)
  return el
}

afterEach(() => {
  closeDialog(false)
  document.body.textContent = ''
  vi.useRealTimers()
})

describe('confirmDialog', () => {
  it('resolves with the answer and closes', async () => {
    const answer = confirmDialog({ title: 'Delete?' })
    expect(isDialogOpen()).toBe(true)
    closeDialog(true)
    expect(await answer).toBe(true)
    expect(isDialogOpen()).toBe(false)
  })

  it('a new question cancels the open one', async () => {
    const first = confirmDialog({ title: 'One' })
    const second = confirmDialog({ title: 'Two' })
    expect(await first).toBe(false)
    closeDialog(true)
    expect(await second).toBe(true)
  })

  it('draws the question, and the buttons answer it', async () => {
    const el = shadow('mini-dialog')
    const answer = confirmDialog({
      title: 'Replace?',
      body: 'This cannot be undone.',
      confirmLabel: 'Replace',
      danger: true,
    })
    await tick()
    const root = el.shadowRoot as ShadowRoot
    expect(root.querySelector('#confirm')?.hasAttribute('hidden')).toBe(false)
    expect(root.querySelector('.title')?.textContent).toBe('Replace?')
    expect(root.querySelector('.body')?.textContent).toBe('This cannot be undone.')
    const yes = root.querySelector<HTMLButtonElement>('#yes')
    expect(yes?.textContent?.trim()).toBe('Replace')
    expect(yes?.className).toBe('mini-btn primary danger')
    yes?.click()
    expect(await answer).toBe(true)
    await tick()
    expect(root.querySelector('#confirm')?.hasAttribute('hidden')).toBe(true)
  })

  it('Escape cancels, wherever focus is', async () => {
    shadow('mini-dialog')
    const answer = confirmDialog({ title: 'Sure?' })
    await tick()
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(await answer).toBe(false)
  })

  it('Tab keeps focus on its two buttons', async () => {
    const el = shadow('mini-dialog')
    confirmDialog({ title: 'Sure?', confirmLabel: 'Delete' })
    await tick()
    const root = el.shadowRoot as ShadowRoot
    const focused = () => root.activeElement?.id
    expect(focused()).toBe('yes')
    const tab = (shiftKey = false) =>
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true }),
      )
    tab()
    expect(focused()).toBe('no')
    tab()
    expect(focused()).toBe('yes')
    tab(true)
    expect(focused()).toBe('no')
  })
})

describe('toast', () => {
  it('shows a message, then hides it', async () => {
    vi.useFakeTimers()
    const el = shadow('mini-toast')
    toast('Saved', 1000)
    await vi.advanceTimersByTimeAsync(0)
    const box = el.shadowRoot?.querySelector('#toast')
    expect(box?.textContent).toBe('Saved')
    expect(box?.hasAttribute('hidden')).toBe(false)
    await vi.advanceTimersByTimeAsync(1000)
    expect(toastMessage.peek()).toBeNull()
    expect(box?.hasAttribute('hidden')).toBe(true)
  })
})

describe('toast options', () => {
  it('an action: a button that hides the toast and runs it; shown 5 s by default', async () => {
    vi.useFakeTimers()
    const el = shadow('mini-toast')
    const undo = vi.fn()
    toast('Deleted 3 ideas', { action: 'Undo', onAction: undo })
    await vi.advanceTimersByTimeAsync(0)
    const button = el.shadowRoot?.querySelector('button')
    expect(button?.textContent).toBe('Undo')
    await vi.advanceTimersByTimeAsync(4900)
    expect(toastMessage.peek()).not.toBeNull()
    button?.click()
    expect(undo).toHaveBeenCalledTimes(1)
    expect(toastMessage.peek()).toBeNull()
  })

  it('ms 0 stays until hidden', async () => {
    vi.useFakeTimers()
    toast('Click an idea to link to', { ms: 0 })
    await vi.advanceTimersByTimeAsync(60_000)
    expect(toastMessage.peek()?.text).toBe('Click an idea to link to')
    hideToast()
    expect(toastMessage.peek()).toBeNull()
  })

  it('a tone: a solid fill in it and its icon; none, the neutral toast without one', async () => {
    const el = shadow('mini-toast')
    const box = () => el.shadowRoot?.querySelector('#toast')
    toast("Couldn't save", { tone: 'danger', action: 'Retry' })
    await tick()
    expect(box()?.className).toBe('action tone danger')
    expect(box()?.querySelector('svg')).not.toBeNull()
    expect(box()?.querySelector('span')?.textContent).toBe("Couldn't save")
    toast('Saved')
    await tick()
    expect(box()?.className).toBe('')
    expect(box()?.querySelector('svg')).toBeNull()
  })
})
