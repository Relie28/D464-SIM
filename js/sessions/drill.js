/**
 * Drills repeat the exact questions you missed until each one is right.
 * A miss, or a right answer that was a guess, comes back a few questions later.
 *
 * There are two kinds:
 *   - after a quiz: a quick drill you can repeat as often as you like
 *   - after a retake or mock: one drill per test. It can be paused, and at 100% it locks for good.
 *     The next retake stays locked until the latest retake's drill is at 100%.
 */
import { CONFIDENCE } from '../config.js';
import { shuffle } from '../helpers/index.js';
import { goTo } from '../navigation/index.js';
import { getMissedQuestions, reshuffleOptions } from '../questions/index.js';
import { findTest, openSession, recordAnswer, saveState, state } from '../state/index.js';
import { createSession, saveCurrentSession, session, setQuestion } from './current-session.js';

const QUESTIONS_BEFORE_REPEAT = 3;

/** An answer clears a drill question only if it was right and not a guess. */
export const isSureAndRight = (result) => result.isCorrect && result.confidence > CONFIDENCE.GUESS;

/* ---------- Quick drills ---------- */

/** name finishes the sentence "Drilling ...", such as "what you missed". */
export function startDrill(questions, name) {
    if (!questions.length) return;
    const allQuestions = questions.map((question, index) => ({ ...question, drillKey: index }));

    openSession();
    createSession('drill', allQuestions.length, {
        name,
        allQuestions: questions,
        queue: shuffle(allQuestions),
        tries: {},
    });
    showNextDrillQuestion();
    saveCurrentSession();
    goTo('session');
}

/* ---------- Drills that belong to a retake or mock ---------- */

/** How far along a test's drill is: { total, cleared, percent }. */
export function getDrillStatus(test) {
    const total = getMissedQuestions(test).length;
    const cleared = test.drillResult ? total : Object.keys(test.drillProgress?.cleared ?? {}).length;
    return { total, cleared, percent: total ? Math.floor((cleared / total) * 100) : 100 };
}

/** The latest retake, if its drill still has to be finished. Otherwise null. */
export function getRetakeToDrill() {
    const latest = state.tests.filter((test) => test.type === 'retake').at(-1);
    const needsDrill = latest && !latest.drillResult && getDrillStatus(latest).total > 0;
    return needsDrill ? latest : null;
}

/** Starts a test's drill, or picks it up where it was paused. */
export function startTestDrill(test) {
    if (test.drillResult) {
        goTo('testResult', test.id);
        return;
    }
    const questions = getMissedQuestions(test).map((question) => ({
        ...question,
        drillKey: question.codeWord,
    }));
    if (!questions.length) return;

    openSession(test.id);
    test.drillProgress ??= {
        cleared: {},
        tries: {},
        results: [],
        answersGiven: 0,
        answersRight: 0,
        waitingAnswers: [],
    };
    bringBackWaitingAnswers(test.drillProgress);
    saveState();

    const { cleared, tries, results, answersGiven, answersRight } = test.drillProgress;
    const questionsLeft = questions.filter((question) => !cleared[question.drillKey]);
    createSession('drill', questions.length, {
        name: test.type === 'retake' ? 'your retake misses' : 'your mock misses',
        testId: test.id,
        queue: shuffle(questionsLeft),
        index: questions.length - questionsLeft.length,
        cleared: { ...cleared },
        tries: { ...tries },
        results: [...results],
        answersGiven,
        answersRight,
    });
    showNextDrillQuestion();
    saveCurrentSession();
    goTo('session');
}

/** Puts the answers from a paused drill back into the history, as part of this session. */
function bringBackWaitingAnswers(progress) {
    const { id, lastSeen } = state.openSession;
    for (const answer of progress.waitingAnswers) {
        const seenBefore = state.lastSeen[answer.questionId] || 0;
        if (!(answer.questionId in lastSeen)) lastSeen[answer.questionId] = seenBefore;
        state.lastSeen[answer.questionId] = Math.max(seenBefore, answer.time);
        state.answers.push({ ...answer, sessionId: id });
    }
    progress.waitingAnswers = [];
}

/** Saves after every answer, so nothing is lost if the page closes. */
function saveTestDrill() {
    const test = findTest(session.testId);
    const { cleared, tries, results, answersGiven, answersRight, index, total } = session;

    if (index < total) {
        test.drillProgress = { cleared, tries, results, answersGiven, answersRight, waitingAnswers: [] };
        return;
    }
    test.drillResult = {
        time: Date.now(),
        total,
        rightFirstTry: results.filter(isSureAndRight).length,
        answersGiven,
    };
    delete test.drillProgress;
    state.answers.sort((a, b) => a.time - b.time);
    state.openSession = null;
}

/* ---------- Both kinds ---------- */

export function showNextDrillQuestion() {
    setQuestion(reshuffleOptions(session.queue.shift()));
}

/** Records an answer. Returns true if it cleared the question, or false if the question will come back. */
export function recordDrillAnswer(result) {
    const { question } = result;
    const isRepeat = Boolean(session.tries[question.drillKey]);
    const isCleared = isSureAndRight(result);

    recordAnswer({ ...result, source: 'drill', isRepeat });
    session.tries[question.drillKey] = (session.tries[question.drillKey] ?? 0) + 1;
    if (!isRepeat) session.results.push(result);

    if (isCleared) {
        session.index += 1;
        if (session.testId) session.cleared[question.drillKey] = true;
    } else {
        const position = Math.min(QUESTIONS_BEFORE_REPEAT, session.queue.length);
        session.queue.splice(position, 0, question);
    }
    if (session.testId) saveTestDrill();
    return isCleared;
}
