import { describe, expect, it } from 'bun:test'
import { childNoteBasename, childNoteDisplayTitle } from './note-creation'

describe('child note naming (issue #6)', () => {
    it('allows editing the entire name and strips an optional extension', () => {
        expect(childNoteBasename('父 - 子 - 孫.md', '父 - 子')).toBe('父 - 子 - 孫')
        expect(childNoteBasename('Custom', '父')).toBe('Custom')
        expect(childNoteBasename('父  -  子', '父')).toBe('父  -  子')
    })

    it('rejects empty, prefix-only and invalid names', () => {
        for (const title of ['', '  ', '父 - ', '父 - .md', 'a/b', 'a:b', '.hidden', 'a.']) {
            expect(childNoteBasename(title, '父')).toBeNull()
        }
    })

    it('shortens exactly the direct parent basename, without changing other names', () => {
        expect(childNoteDisplayTitle('父 - 子 - 孫', '父 - 子')).toBe('孫')
        expect(childNoteDisplayTitle('父 - 子', '新父')).toBe('父 - 子')
        expect(childNoteDisplayTitle('父 - 子', '父')).toBe('子')
        expect(childNoteDisplayTitle('父 - ', '父')).toBe('父 - ')
    })
})
