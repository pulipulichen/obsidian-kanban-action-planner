import { Notice, Platform } from 'obsidian'
import type { TFile, Workspace } from 'obsidian'
import type { PluginSettings } from '../../types/plugin-settings.intf'

/** Only the explicitly chosen current-tab mode may navigate the WBS leaf. */
export async function openWbsNote(
    workspace: Workspace,
    file: TFile,
    mode: PluginSettings['wbsNoteOpenMode'] = 'window'
): Promise<void> {
    if (mode === 'window') {
        if (Platform.isDesktopApp) {
            try {
                await workspace.getLeaf('window').openFile(file)
                return
            } catch {
                // Older Electron or an unavailable popout: fall back to a new tab.
            }
        }
        new Notice('Separate windows are unavailable; opening the note in a new tab.')
    }
    try {
        await workspace.getLeaf(mode === 'current' ? false : 'tab').openFile(file)
    } catch {
        new Notice('Could not open the note.')
    }
}
