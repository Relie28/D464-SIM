/**
 * A session (quiz, word test, math practice, sorting or drill) counts only once it's finished.
 *
 * openSession() remembers how things stood before it began. closeSession() keeps the
 * results. discardOpenSession() puts everything back. The app also calls
 * discardOpenSession() when it starts, in case the page was closed halfway through.
 */
import { clearActiveSession, saveState, state } from './store.js';

/** testId is only given for the drill that belongs to a retake or mock. */
export function openSession(testId) {
    discardOpenSession();
    state.openSession = {
        id: Date.now(),
        testId,
        levels: structuredClone(state.levels),
        lastSeen: {},
    };
    saveState();
}

export function closeSession() {
    state.openSession = null;
    clearActiveSession();
    saveState();
}

export function discardOpenSession() {
    clearActiveSession();
    const session = state.openSession;
    if (!session) return;

    keepDrillAnswers(session);
    state.answers = state.answers.filter((answer) => answer.sessionId !== session.id);
    state.levels = session.levels;
    restoreLastSeen(session.lastSeen);
    state.openSession = null;
    saveState();
}

/** A test's drill can be paused, so its answers wait with the test until the drill is finished. */
function keepDrillAnswers(session) {
    const test = session.testId && findTest(session.testId);
    if (!test?.drillProgress) return;
    test.drillProgress.waitingAnswers = state.answers.filter((answer) => answer.sessionId === session.id);
}

function restoreLastSeen(previousTimes) {
    for (const [questionId, time] of Object.entries(previousTimes)) {
        if (time) state.lastSeen[questionId] = time;
        else delete state.lastSeen[questionId];
    }
}

export function findTest(id) {
    return state.tests.find((test) => test.id === Number(id));
}
