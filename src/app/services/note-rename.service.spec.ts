import { describe, expect, mock, test } from 'bun:test'
import { App, TFile } from 'obsidian'
import { renameNote } from './note-rename.service'

function setup(existing = '') {
    const file = Object.assign(new TFile(), {
        path: 'Tasks/Untitled.md',
        basename: 'Untitled',
        extension: 'md'
    })
    const renameFile = mock(async (_file: TFile, _path: string) => {})
    const app: App = Object.assign(new App(), {
        fileManager: { renameFile },
        vault: {
            getFileByPath: (path: string) => (path === file.path ? file : null),
            getAbstractFileByPath: (path: string) => (path === existing ? { path } : null)
        }
    })
    return { file, app, renameFile }
}

describe('renameNote', () => {
    test('renames through the file manager in the same folder with the same extension', async () => {
        const { app, file, renameFile } = setup()
        await renameNote(app, file, ' Review  notes ')
        expect(renameFile).toHaveBeenCalledWith(file, 'Tasks/Review  notes.md')
    })

    test.each(['', '   ', '../escape', 'a/b', 'a#b', 'a\u0000b', '.hidden', 'last.'])(
        'rejects invalid basename %p',
        async (name) => {
            const { app, file, renameFile } = setup()
            expect(
                await renameNote(app, file, name).catch((error: unknown) => error)
            ).toBeInstanceOf(Error)
            expect(renameFile).not.toHaveBeenCalled()
        }
    )

    test('does not overwrite a conflicting path', async () => {
        const { app, file, renameFile } = setup('Tasks/Existing.md')
        const result = await renameNote(app, file, 'Existing').catch((error: unknown) => error)
        expect(result).toEqual(new Error('A file or folder with that name already exists.'))
        expect(renameFile).not.toHaveBeenCalled()
    })

    test('does not write when the name matches the current basename', async () => {
        const { app, file, renameFile } = setup()
        await renameNote(app, file, 'Untitled')
        expect(renameFile).not.toHaveBeenCalled()
    })
})
