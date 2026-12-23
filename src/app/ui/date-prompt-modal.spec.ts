import { expect, it, mock } from 'bun:test'
import { App } from 'obsidian'
import { addDays, toDateKey } from '../domain/calendar'
import { DatePromptModal } from './date-prompt-modal'

it('stages relative dates and writes only when Set is clicked', () => {
    const submit = mock((_value: string | null) => {})
    const modal = new DatePromptModal(new App(), 'Date', '', submit, 1, true)
    const buttons = new Map<string, EventTarget>()
    const words = Object.assign(new EventTarget(), { value: '', focus() {} })
    const picker = Object.assign(new EventTarget(), { value: '' })
    const hint = { setText() {}, removeClass() {}, toggleClass() {}, hasClass: () => false }
    const actions = {
        createEl: (_tag: string, options: { text: string }) => {
            const button = new EventTarget()
            buttons.set(options.text, button)
            return button
        }
    }
    modal.titleEl.setText = () => {}
    Object.assign(modal.contentEl, {
        createEl: (_tag: string, options: { type: string }) =>
            options.type === 'date' ? picker : words,
        createDiv: (options: { cls: string }) =>
            options.cls === 'kap-date-actions' ? actions : hint
    })
    const close = mock(() => {})
    modal.close = close
    const old = Object.getOwnPropertyDescriptor(globalThis, 'window')
    Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: { setTimeout: () => 0 }
    })
    try {
        modal.onOpen()
        expect(picker.value).toBe('')
        for (const [label, offset] of [
            ['Yesterday', -1],
            ['Today', 0],
            ['Tomorrow', 1]
        ] as const) {
            words.value = 'unrecognized'
            buttons.get(label)?.dispatchEvent(new Event('click'))
            expect(picker.value).toBe(toDateKey(addDays(new Date(), offset)))
            expect(words.value).toBe('')
            expect(submit).not.toHaveBeenCalled()
            expect(close).not.toHaveBeenCalled()
        }
        buttons.get('Cancel')?.dispatchEvent(new Event('click'))
        expect(submit).not.toHaveBeenCalled()
        expect(close).toHaveBeenCalledTimes(1)
        buttons.get('Set')?.dispatchEvent(new Event('click'))
        expect(submit.mock.calls).toEqual([[picker.value]])
    } finally {
        if (old) Object.defineProperty(globalThis, 'window', old)
        else Reflect.deleteProperty(globalThis, 'window')
    }
})
