import { describe, expect, test } from 'bun:test'
import { readWbsColumns, WBS_COLUMNS } from './wbs-columns'

describe('WBS columns', () => {
    test.each([undefined, null, 'status'])('defaults older views without a list (%p)', (value) => {
        expect(readWbsColumns(value)).toEqual(['status', 'start'])
    })

    test('persists an explicit empty selection', () => {
        expect(readWbsColumns([])).toEqual([])
    })

    test('deduplicates valid columns in display order', () => {
        expect(readWbsColumns(['due', 'unknown', 'status', 'due'])).toEqual(['status', 'due'])
    })

    test.each(WBS_COLUMNS.map(([column]) => column))('can show only %s', (column) => {
        expect(readWbsColumns([column])).toEqual([column])
    })
})
