/**
 * Everything the app remembers, saved in this browser's storage.
 *
 * state = {
 *     version: 2,
 *     answers: [],        every answer given (see recordAnswer in answers.js)
 *     tests: [],          every finished quiz, retake and mock
 *     lastSeen: {},       question id -> when it was last answered
 *     levels: {},         competency id -> { level, rightInARow, wrongInARow }
 *     activeMock: null,   a retake or mock that was started but not finished
 *     openSession: null,  how things stood before the current session (see sessions.js)
 *     clockOn: true,      whether quizzes use a clock
 * }
 *
 * If you change this shape, raise the version and convert old saves the way
 * convert-version-1.js does, so nobody loses progress.
 */
import { skillAreas } from '../data.js';
import { convertVersion1 } from './convert-version-1.js';

const STORAGE_KEY = 'wgu_ops_v2';
const ACTIVE_SESSION_KEY = 'wgu_ops_active_session_v1';

/** Saves from before the code was split into files. They're read once and never changed. */
const VERSION_1_STORAGE_KEY = 'wgu_ops_v1';

export let state = createEmptyState();

/** False when the browser blocks storage, so the Home page can warn about it. */
export let canSave = true;

export function createEmptyState() {
    const levels = {};
    for (const area of Object.values(skillAreas)) {
        levels[area.id] = { level: area.startingLevel, rightInARow: 0, wrongInARow: 0 };
    }
    return {
        version: 2,
        answers: [],
        tests: [],
        lastSeen: {},
        levels,
        activeMock: null,
        openSession: null,
        clockOn: true,
    };
}

/** Swaps in a different state, such as a loaded backup or an empty one. */
export function replaceState(newState) {
    state = { ...createEmptyState(), ...newState };
}

export function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(VERSION_1_STORAGE_KEY);
        if (saved) replaceState(readSave(saved));
    } catch {
        canSave = false;
    }
}

export function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        canSave = true;
    } catch {
        canSave = false;
    }
}

export function saveActiveSession(session) {
    try {
        localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
        canSave = true;
    } catch {
        canSave = false;
    }
}

export function loadActiveSession() {
    try {
        const saved = localStorage.getItem(ACTIVE_SESSION_KEY);
        return saved ? JSON.parse(saved) : null;
    } catch {
        canSave = false;
        return null;
    }
}

export function clearActiveSession() {
    try {
        localStorage.removeItem(ACTIVE_SESSION_KEY);
    } catch {
        canSave = false;
    }
}

/** Reads saved text from this version or the one before. Throws an error if it's neither. */
export function readSave(text) {
    const save = JSON.parse(text);
    if (save?.version === 2 && Array.isArray(save.answers) && Array.isArray(save.tests)) return save;
    if (save?.v === 1 && Array.isArray(save.log) && Array.isArray(save.sess)) return convertVersion1(save);
    throw new Error('This is not a save from this app.');
}
