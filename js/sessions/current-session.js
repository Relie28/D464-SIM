/**
 * The session you're in right now: a quiz, word test, math practice, sorting or drill.
 */
import { codeWordByNumber } from '../data.js';
import { clearActiveSession, loadActiveSession, saveActiveSession, state } from '../state/store.js';

export let session = null;

/** The last session you finished, so Forward can return to its results. */
let finishedSession = null;

/**
 * kind is 'quiz', 'words', 'math', 'sort' or 'drill'.
 * total is the number of questions. details holds anything only that kind needs.
 */
export function createSession(kind, total, details) {
    session = {
        kind,
        total,
        index: 0,
        question: null,
        selected: null,
        isAnswered: false,
        shownAt: 0,
        used: new Set(),
        results: [],
        answersGiven: 0,
        answersRight: 0,
        addressToOpen: null,
        ...details,
    };
}

export function saveCurrentSession() {
    if (!session || !state.openSession) {
        clearActiveSession();
        return;
    }
    saveActiveSession({ ...session, used: [...session.used] });
}

export function restoreCurrentSession() {
    const saved = loadActiveSession();
    if (!saved || !state.openSession) return false;
    session = { ...saved, used: new Set(saved.used ?? []) };
    return true;
}

export function rememberFinishedSession() {
    finishedSession = session;
}

export const hasFinishedSession = () => finishedSession !== null;

export function reopenFinishedSession() {
    session = finishedSession;
}

export function setQuestion(question) {
    session.question = question;
    session.selected = null;
    session.typedDraft = '';
    session.isAnswered = false;
    session.lastOutcome = null;
}

/** True once the last question has been answered. */
export function isSessionComplete() {
    if (!session.isAnswered) return false;
    return session.kind === 'drill' ? !session.queue.length : session.index + 1 >= session.total;
}

/** The competency a question counts toward, or 'wordBank'. */
export function getSkillArea(question) {
    if (question.isWordBank) return 'wordBank';
    return codeWordByNumber[question.codeWord ?? question.topicNumber].competency;
}
