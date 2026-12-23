import { expect, it, mock } from 'bun:test'
import { TFile } from 'obsidian'
import type { KanbanCard } from '../board/types'
import { handleWbsShortcut } from './wbs-shortcuts'

it('dispatches only focused note shortcuts and consumes repeats without another action', () => {
    const row = {} as HTMLElement
    const card = { file: Object.assign(new TFile(), { extension: 'md' }) } as KanbanCard
    const actions = {
        onRename: mock((_card: KanbanCard) => {}),
        onCreateChild: mock((_card: KanbanCard) => {}),
        onDelete: mock((_card: KanbanCard) => {})
    }
    const press = (key: string, overrides: Partial<KeyboardEvent> = {}) => {
        const event = {
            key,
            target: row,
            preventDefault: mock(() => {}),
            stopPropagation: mock(() => {}),
            ...overrides
        } as unknown as KeyboardEvent
        return handleWbsShortcut(event, row, card, actions)
    }
    const preventDefault = mock(() => {})
    const stopPropagation = mock(() => {})
    expect(press(' ', { preventDefault, stopPropagation })).toBe(true)
    expect(preventDefault).toHaveBeenCalledTimes(1)
    expect(stopPropagation).toHaveBeenCalledTimes(1)
    expect(press(' ', { repeat: true })).toBe(true)
    expect(press('F2', { preventDefault, stopPropagation })).toBe(false)
    expect(preventDefault).toHaveBeenCalledTimes(1)
    expect(stopPropagation).toHaveBeenCalledTimes(1)
    expect(press('F10')).toBe(true)
    expect(press('Delete')).toBe(true)
    expect(press('Delete', { repeat: true })).toBe(true)
    expect(press(' ', { target: {} as HTMLElement })).toBe(false)
    expect(press(' ', { isComposing: true })).toBe(false)
    expect(press(' ', { ctrlKey: true })).toBe(false)
    expect(press('F10', { shiftKey: true })).toBe(false)
    expect(press('Delete', { isComposing: true })).toBe(false)
    expect(press('Delete', { defaultPrevented: true })).toBe(false)
    expect(actions.onRename.mock.calls).toEqual([[card]])
    expect(actions.onCreateChild.mock.calls).toEqual([[card]])
    expect(actions.onDelete.mock.calls).toEqual([[card]])
})
