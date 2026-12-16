import { Modal } from 'obsidian'
import type { App, TFile } from 'obsidian'
import { childNoteBasename } from '../domain/note-creation'

/** Keep the same parent while creating one or several child notes. */
export class ChildNoteModal extends Modal {
    private busy = false
    private closed = false

    constructor(
        app: App,
        private readonly parent: TFile,
        private readonly createNote: (name: string) => Promise<void>,
        private readonly restoreFocus: () => void
    ) {
        super(app)
    }

    override onOpen(): void {
        this.closed = false
        this.titleEl.setText('Create child note')
        this.contentEl.createEl('p', {
            cls: 'kap-modal-subtitle',
            text: `Parent: ${this.parent.basename}`
        })
        this.contentEl.createEl('p', {
            cls: 'kap-create-preview',
            text: `Location: ${this.parent.parent?.path ?? '/'}`
        })
        const input = this.contentEl.createEl('input', {
            type: 'text',
            cls: 'kap-text-input',
            attr: { 'aria-label': 'Note name', 'spellcheck': 'false' }
        })
        const error = this.contentEl.createDiv({ attr: { role: 'alert' } })
        const actions = this.contentEl.createDiv({ cls: 'kap-date-actions' })
        const cancel = actions.createEl('button', { text: 'Cancel' })
        const another = actions.createEl('button', { text: 'Create & another' })
        const create = actions.createEl('button', { text: 'Create', cls: 'mod-cta' })
        let composing = false
        const sync = (): void => {
            const disabled =
                this.busy || childNoteBasename(input.value, this.parent.basename) === null
            create.disabled = disabled
            another.disabled = disabled
            input.disabled = this.busy
            cancel.disabled = this.busy
        }
        const reset = (): void => {
            input.value = `${this.parent.basename} - `
            input.focus()
            input.setSelectionRange(input.value.length, input.value.length)
            sync()
        }
        const submit = async (again: boolean): Promise<void> => {
            if (this.busy || !childNoteBasename(input.value, this.parent.basename)) return
            this.busy = true
            sync()
            error.setText('')
            try {
                await this.createNote(input.value)
                if (this.closed) return
                if (!again) this.close()
                else {
                    this.busy = false
                    reset()
                }
            } catch (reason: unknown) {
                if (!this.closed) {
                    error.setText(
                        reason instanceof Error ? reason.message : 'Could not create note.'
                    )
                }
            } finally {
                this.busy = false
                if (!this.closed) {
                    sync()
                    input.focus()
                }
            }
        }
        cancel.addEventListener('click', () => this.close())
        create.addEventListener('click', () => void submit(false))
        another.addEventListener('click', () => void submit(true))
        input.addEventListener('input', sync)
        input.addEventListener('compositionstart', () => {
            composing = true
        })
        input.addEventListener('compositionend', () => {
            composing = false
        })
        input.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter') return
            event.stopPropagation()
            if (event.isComposing || composing) return
            event.preventDefault()
            if (!event.repeat) void submit(event.ctrlKey || event.metaKey)
        })
        reset()
    }

    override onClose(): void {
        this.closed = true
        this.contentEl.empty()
        this.restoreFocus()
    }
}
