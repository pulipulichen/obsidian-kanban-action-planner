import { Modal } from 'obsidian'
import type { App, TFile } from 'obsidian'
import { renameNote } from '../../services/note-rename.service'

export class RenameNoteModal extends Modal {
    constructor(
        app: App,
        private readonly file: TFile
    ) {
        super(app)
    }

    override onOpen(): void {
        this.titleEl.setText('Rename note')
        const form = this.contentEl.createEl('form')
        const input = form.createEl('input', {
            type: 'text',
            value: this.file.basename,
            attr: {
                'aria-label': 'File name without extension',
                'spellcheck': 'false'
            }
        })
        const error = form.createDiv({ attr: { role: 'alert' } })
        const actions = form.createDiv({ cls: 'kap-date-actions' })
        const cancel = actions.createEl('button', {
            type: 'button',
            text: 'Cancel'
        })
        cancel.addEventListener('click', () => this.close())
        const submit = actions.createEl('button', {
            type: 'submit',
            text: 'Rename',
            cls: 'mod-cta'
        })
        input.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter') return
            event.stopPropagation()
            if (event.isComposing) return
            event.preventDefault()
            if (!event.repeat && !submit.disabled) form.requestSubmit(submit)
        })
        form.addEventListener('submit', (event) => {
            event.preventDefault()
            if (submit.disabled) return
            submit.disabled = true
            error.setText('')
            void renameNote(this.app, this.file, input.value)
                .then(() => this.close())
                .catch((reason: unknown) => {
                    error.setText(
                        reason instanceof Error ? reason.message : 'Could not rename note.'
                    )
                    input.focus()
                })
                .finally(() => {
                    submit.disabled = false
                })
        })
        input.focus()
        input.select()
    }

    override onClose(): void {
        this.contentEl.empty()
    }
}
