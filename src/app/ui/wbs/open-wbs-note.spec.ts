import { expect, it, mock } from 'bun:test'
import { TFile } from 'obsidian'
import type { Workspace } from 'obsidian'
import { openWbsNote } from './open-wbs-note'

it('opens the note in a popout without navigating the current leaf', async () => {
    const file = new TFile()
    const openFile = mock((_file: TFile) => Promise.resolve())
    const getLeaf = mock((_type: string) => ({ openFile }))
    await openWbsNote({ getLeaf } as unknown as Workspace, file)
    expect(getLeaf.mock.calls).toEqual([['window']])
    expect(openFile.mock.calls).toEqual([[file]])
})

it('falls back to a new tab instead of the WBS leaf when popout fails', async () => {
    const file = new TFile()
    const openFile = mock((_file: TFile) => Promise.resolve())
    const getLeaf = mock((type: string) => {
        if (type === 'window') throw new Error('Unsupported')
        return { openFile }
    })
    await openWbsNote({ getLeaf } as unknown as Workspace, file)
    expect(getLeaf.mock.calls).toEqual([['window'], ['tab']])
    expect(openFile.mock.calls).toEqual([[file]])
})
