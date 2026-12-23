import type { KanbanCard } from '../board/types'

interface WbsNoteActions {
    onRename(this: void, card: KanbanCard): void
    onCreateChild(this: void, card: KanbanCard): void
    onDelete(this: void, card: KanbanCard): void
}

/** Handle only unmodified keys on a focused, real note; nested editors own their keys. */
export function handleWbsShortcut(
    event: KeyboardEvent,
    row: HTMLElement,
    card: KanbanCard,
    actions: WbsNoteActions
): boolean {
    if (
        event.target !== row ||
        event.defaultPrevented ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
    )
        return false

    const action =
        event.key === 'F2'
            ? actions.onRename
            : event.key === 'F10'
              ? actions.onCreateChild
              : event.key === 'Delete' && card.file.extension === 'md'
                ? actions.onDelete
                : null
    if (!action) return false
    event.preventDefault()
    event.stopPropagation()
    if (!event.repeat) action(card)
    return true
}
