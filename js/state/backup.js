/**
 * Saves progress to a file and loads it back.
 */
import { discardOpenSession } from './sessions.js';
import { readSave, replaceState, saveState, state } from './store.js';

/** All of your progress as text. */
export const getBackupText = () => JSON.stringify(state);

export function downloadBackup() {
    const date = new Date().toISOString().slice(0, 10);
    const file = new Blob([getBackupText()], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = `ops-sim-backup-${date}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

/** Returns true if the file was a backup from this app, or false if nothing was changed. */
export async function loadBackup(file) {
    try {
        replaceState(readSave(await file.text()));
    } catch {
        return false;
    }
    discardOpenSession();
    saveState();
    return true;
}
