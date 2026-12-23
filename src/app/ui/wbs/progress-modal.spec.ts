import { expect, it, mock } from 'bun:test'
import { App } from 'obsidian'
import { ProgressPromptModal } from './progress-modal'

it('quick completion submits 100 and closes, even if already complete', () => {
    for (const initial of [null, 50, 100]) {
        const submit = mock((_value: number | null) => {})
        const modal = new ProgressPromptModal(new App(), 'Progress', initial, submit)
        const buttons = new Map<string, EventTarget>()
        const actions = {
            createEl: (_tag: string, options: { text: string }) => {
                const button = new EventTarget()
                buttons.set(options.text, button)
                return button
            }
        }
        modal.titleEl.setText = () => {}
        Object.assign(modal.contentEl, {
            createEl: () => Object.assign(new EventTarget(), { focus() {} }),
            createDiv: () => actions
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
            buttons.get('100%')?.dispatchEvent(new Event('click'))
            expect(submit.mock.calls).toEqual([[100]])
            expect(close).toHaveBeenCalledTimes(1)
        } finally {
            if (old) Object.defineProperty(globalThis, 'window', old)
            else Reflect.deleteProperty(globalThis, 'window')
        }
    }
})
