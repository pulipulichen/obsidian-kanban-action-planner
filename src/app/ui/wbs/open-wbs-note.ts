import { Notice, Platform } from 'obsidian'
import type { TFile, Workspace } from 'obsidian'

/** Never navigate the WBS leaf, even when the platform cannot create a popout. */
export async function openWbsNote(workspace: Workspace, file: TFile): Promise<void> {
    if (Platform.isDesktopApp) {
        try {
            await workspace.getLeaf('window').openFile(file)
            return
        } catch {
            // Older Electron or an unavailable popout: fall back to a new tab.
        }
    }
    new Notice('Separate windows are unavailable; opening the note in a new tab.')
    try {
        await workspace.getLeaf('tab').openFile(file)
    } catch {
        new Notice('Could not open the note.')
    }
}
