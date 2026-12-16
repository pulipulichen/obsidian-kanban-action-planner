import { expect, it, mock } from 'bun:test'
import { App, TFile } from 'obsidian'
import { RenameNoteModal } from './rename-note-modal'

it('routes Enter through the form only outside IME composition and key repeat', () => {
    const input = Object.assign(new EventTarget(), { focus() {}, select() {} })
    const submit = { disabled: false }
    const requestSubmit = mock((_button: typeof submit) => {})
    const actions = {
        createEl: (_tag: string, options: { type: string }) =>
            options.type === 'submit' ? submit : new EventTarget()
    }
    const form = Object.assign(new EventTarget(), {
        createEl: () => input,
        createDiv: (options: { cls?: string }) => (options.cls ? actions : {}),
        requestSubmit
    })
    const modal = new RenameNoteModal(new App(), new TFile())
    modal.titleEl.setText = () => {}
    Object.assign(modal.contentEl, { createEl: () => form })
    modal.onOpen()

    function pressEnter(isComposing = false, repeat = false): Event {
        const event = Object.assign(new Event('keydown', { cancelable: true }), {
            key: 'Enter',
            isComposing,
            repeat
        })
        input.dispatchEvent(event)
        return event
    }

    expect(pressEnter(true).defaultPrevented).toBe(false)
    expect(pressEnter(false, true).defaultPrevented).toBe(true)
    submit.disabled = true
    pressEnter()
    expect(requestSubmit).not.toHaveBeenCalled()
    submit.disabled = false
    expect(pressEnter().defaultPrevented).toBe(true)
    expect(requestSubmit.mock.calls).toEqual([[submit]])
})
