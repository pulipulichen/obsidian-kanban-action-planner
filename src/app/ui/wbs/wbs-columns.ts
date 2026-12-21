export const WBS_COLUMNS = [
    ['status', 'Status'],
    ['progress', 'Progress'],
    ['start', 'Start date'],
    ['due', 'Due date'],
    ['estimate', 'Estimate'],
    ['tracked', 'Tracked time'],
    ['budget', 'Weekly budget'],
    ['lifecycle', 'Lifecycle']
] as const

export type WbsColumn = (typeof WBS_COLUMNS)[number][0]

export const DEFAULT_WBS_COLUMNS: readonly WbsColumn[] = ['status', 'progress', 'start']

/** An explicit empty list means hide all. Preserve the rendered order. */
export function readWbsColumns(value: unknown): readonly WbsColumn[] {
    if (!Array.isArray(value)) return DEFAULT_WBS_COLUMNS
    return WBS_COLUMNS.map(([column]) => column).filter((column) => value.includes(column))
}
