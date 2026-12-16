import type { App, TFile } from 'obsidian'
import { hasIllegalNoteNameCharacters } from '../domain/note-creation'

/** Rename the Markdown file in place through Obsidian's link-aware file manager. */
export async function renameNote(app: App, file: TFile, input: string): Promise<void> {
    const name = input.trim()
    if (name === file.basename) return
    if (!name) throw new Error('Enter a file name.')
    if (name.startsWith('.') || name.endsWith('.') || hasIllegalNoteNameCharacters(name)) {
        throw new Error('Enter a valid file name without a leading or trailing dot.')
    }
    if (app.vault.getFileByPath(file.path) !== file) {
        throw new Error('This note is no longer in the vault.')
    }
    const folder = file.path.slice(0, file.path.lastIndexOf('/') + 1)
    const destination = `${folder}${name}.${file.extension}`
    const existing = app.vault.getAbstractFileByPath(destination)
    if (existing && existing !== file) {
        throw new Error('A file or folder with that name already exists.')
    }
    await app.fileManager.renameFile(file, destination)
}
