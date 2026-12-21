import { describe, expect, it } from 'bun:test'
import { App, TFile } from 'obsidian'
import { normalizeStatusValue } from '../../domain/status'
import { groupByTypeAndStatus } from '../../domain/timeline'
import { setStatusProperty } from '../../services/frontmatter.service'
import type { KanbanCard } from '../../ui/board/types'
import { DEFAULT_STATUSES } from '../../constants'
import { createDefaultNoteType, DEFAULT_NOTE_TYPE_ID } from '../../services/note-type.service'
import { KanbanActionPlannerView } from './kanban-view'

/** Exercise the actual view's status resolution without mounting a Bases DOM. */
function statusView(
    viewValues: string[],
    defaultProperty: string,
    viewProperty: string | null = null
): KanbanActionPlannerView {
    return Object.assign(
        Object.create(KanbanActionPlannerView.prototype) as KanbanActionPlannerView,
        {
            config: { getAsPropertyId: () => viewProperty },
            viewConfig: { get: (key: string) => (key === 'statuses' ? viewValues : viewProperty) },
            plugin: {
                settings: {
                    defaultStatuses: [...DEFAULT_STATUSES],
                    defaultStatusProperty: defaultProperty,
                    noteTypes: []
                }
            },
            noteType: createDefaultNoteType(DEFAULT_NOTE_TYPE_ID, 'Default', 'local'),
            noteTypeStatusValues: null,
            noteTypeByPath: new Map(),
            availableProperties: ['title'],
            cardsByKey: new Map(),
            allCards: []
        }
    )
}

describe('WBS status property resolution (issue #10)', () => {
    const file = Object.assign(new TFile(), { path: 'Notes/No status.md' })

    it('uses the configured default property for untyped notes without a status key', () => {
        const view = statusView([], 'stage')
        expect(view['resolveColumnValues']()).toEqual([...DEFAULT_STATUSES])
        view['statusProperty'] = view['resolveStatusProperty']()
        expect(view['statusPropertyForFile'](file)).toBe('stage')
    })

    it('keeps explicit view values and properties authoritative (issue #7)', () => {
        const view = statusView(['20 - Doing'], 'stage')
        view['statusProperty'] = view['resolveStatusProperty']()
        expect(view['statusPropertyForFile'](file)).toBe('stage')
        const overridden = statusView(['20 - Doing'], 'stage', 'note.progress')
        overridden['statusProperty'] = overridden['resolveStatusProperty']()
        expect(overridden['statusPropertyForFile'](file)).toBe('progress')
    })

    it('preserves a recognized type property and the view override above it', () => {
        const type = createDefaultNoteType('task', 'Task', 'starter-kit')
        type.statusProperty = 'task_state'
        for (const override of [null, 'note.progress']) {
            const view = statusView([], 'stage', override)
            view['plugin'].settings.noteTypes = [type]
            view['noteTypeByPath'].set(file.path, { id: type.id, name: type.name })
            view['statusProperty'] = view['resolveStatusProperty']()
            expect(view['statusPropertyForFile'](file)).toBe(override ? 'progress' : 'task_state')
        }
    })

    for (const widget of ['text', 'multitext']) {
        it(`writes and reads the full default status using the vault's ${widget} property type`, async () => {
            const fm: Record<string, unknown> = { title: 'Task' }
            const app = Object.assign(new App(), {
                fileManager: {
                    processFrontMatter: (
                        _file: TFile,
                        update: (frontmatter: Record<string, unknown>) => void
                    ): Promise<void> => {
                        update(fm)
                        return Promise.resolve()
                    }
                },
                metadataTypeManager: { getAssignedWidget: () => widget }
            })
            const view = statusView([], 'stage')
            view['statusProperty'] = view['resolveStatusProperty']()
            const property = view['statusPropertyForFile'](file)
            expect(property).toBe('stage')
            if (property === null) throw new Error('Unresolved status property')
            expect(fm).toEqual({ title: 'Task' })
            const selected = '20 - 準備中'
            await setStatusProperty(app, file, property, selected)
            expect(fm[property]).toEqual(widget === 'multitext' ? [selected] : selected)
            expect(normalizeStatusValue(fm[property])).toBe(selected)
            const groups = groupByTypeAndStatus(
                [fm],
                () => null,
                (note) => normalizeStatusValue(note[property])
            )
            expect(groups[0]?.groups[0]?.status).toBe(selected)
        })
    }

    it('does not invent a property when the default is blank', async () => {
        const view = statusView([], ' ')
        view['statusProperty'] = view['resolveStatusProperty']()
        expect(view['statusPropertyForFile'](file)).toBeNull()
        const card = { file, key: file.path, statusValue: null } as KanbanCard
        // No board/order state is mounted: reaching the move would throw.
        expect(await view['setCardStatus'](card, '20 - 準備中', '20 - 準備中')).toBe(false)
        expect(card.statusValue).toBeNull()
    })
})
