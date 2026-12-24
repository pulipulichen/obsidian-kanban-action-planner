import { expect, it, mock } from 'bun:test'
import { TFile } from 'obsidian'
import type { Workspace } from 'obsidian'
import { openWbsNote } from './open-wbs-note'

const workspaceWith = <T>(getLeaf: T): Workspace =>
    Object.assign(Object.create(null) as Workspace, { getLeaf })

it('opens the note in a popout without navigating the current leaf', async () => {
    const file = new TFile()
    const openFile = mock((_file: TFile) => Promise.resolve())
    const getLeaf = mock((_type: string) => ({ openFile }))
    await openWbsNote(workspaceWith(getLeaf), file, 'window')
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
    await openWbsNote(workspaceWith(getLeaf), file, 'window')
    expect(getLeaf.mock.calls).toEqual([['window'], ['tab']])
    expect(openFile.mock.calls).toEqual([[file]])
})

it('opens directly in a new tab by default', async () => {
    const file = new TFile()
    const openFile = mock((_file: TFile) => Promise.resolve())
    const getLeaf = mock((_type: string) => ({ openFile }))
    await openWbsNote(workspaceWith(getLeaf), file)
    expect(getLeaf.mock.calls).toEqual([['tab']])
    expect(openFile.mock.calls).toEqual([[file]])
})

it('opens directly in a new tab when selected', async () => {
    const file = new TFile()
    const openFile = mock((_file: TFile) => Promise.resolve())
    const getLeaf = mock((_type: string) => ({ openFile }))
    await openWbsNote(workspaceWith(getLeaf), file, 'tab')
    expect(getLeaf.mock.calls).toEqual([['tab']])
    expect(openFile.mock.calls).toEqual([[file]])
})

it('opens in the current tab only when selected', async () => {
    const file = new TFile()
    const openFile = mock((_file: TFile) => Promise.resolve())
    const getLeaf = mock((_type: string | boolean) => ({ openFile }))
    await openWbsNote(workspaceWith(getLeaf), file, 'current')
    expect(getLeaf.mock.calls).toEqual([[false]])
    expect(openFile.mock.calls).toEqual([[file]])
})

it('does not navigate the current leaf if both separate locations fail', async () => {
    const file = new TFile()
    const getLeaf = mock((_type: string) => {
        throw new Error('Unavailable')
    })
    await openWbsNote(workspaceWith(getLeaf), file, 'window')
    expect(getLeaf.mock.calls).toEqual([['window'], ['tab']])
})
