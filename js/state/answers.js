/**
 * The history of answers, and the accuracy worked out from it.
 */
import { COLD_AFTER } from '../config.js';
import { preAssessmentByNumber } from '../data.js';
import { state } from './store.js';

/** Older answers are dropped after this many, to stay inside the browser's storage limit. */
const MOST_ANSWERS_KEPT = 8000;

/** When a question was last answered, or 0 if it never was. */
export function lastSeen(questionId) {
    return state.lastSeen[questionId] || 0;
}

/**
 * Adds one answer to the history.
 * source says where it came from: quiz, words, math, sort, drill, retake, mock or wordRound.
 * isRepeat marks a drill question that came back after a miss.
 */
export function recordAnswer({ question, isCorrect, confidence, milliseconds, source, isRepeat }) {
    const now = Date.now();
    const seenBefore = state.lastSeen[question.id];
    const session = state.openSession;

    if (session && !(question.id in session.lastSeen)) session.lastSeen[question.id] = seenBefore || 0;

    state.answers.push({
        time: now,
        sessionId: session?.id,
        questionId: question.id,
        codeWord: question.codeWord,
        termId: question.termId,
        mathId: question.mathId,
        kind: question.kind,
        level: question.level,
        isCorrect,
        confidence,
        milliseconds: Math.round(milliseconds),
        source,
        isRepeat: isRepeat || undefined,
        isCold: Boolean(question.isGenerated || !seenBefore || now - seenBefore > COLD_AFTER),
    });
    state.answers = state.answers.slice(-MOST_ANSWERS_KEPT);
    state.lastSeen[question.id] = now;
}

/** Turns counts into { correct, total, percent }. percent is null when there are no answers. */
export function toAccuracy(correct, total) {
    return { correct, total, percent: total ? Math.round((correct / total) * 100) : null };
}

function accuracyWhere(matches) {
    const answers = state.answers.filter(matches);
    return toAccuracy(answers.filter((answer) => answer.isCorrect).length, answers.length);
}

/** Every answer on one of the 72 topics, including both WGU attempts. */
export function codeWordAccuracy(number) {
    const { attempt1, attempt2, correctIndex } = preAssessmentByNumber[number];
    const wguCorrect = [attempt1, attempt2].filter((pick) => pick === correctIndex).length;
    const practice = accuracyWhere((answer) => answer.codeWord === Number(number));
    return toAccuracy(practice.correct + wguCorrect, practice.total + 2);
}

export function termAccuracy(termId) {
    return accuracyWhere((answer) => answer.termId === termId);
}

export function mathAccuracy(mathId) {
    return accuracyWhere((answer) => answer.mathId === mathId);
}

export function sortSetAccuracy(sortSetId) {
    return accuracyWhere((answer) => answer.questionId.startsWith(`s-${sortSetId}-`));
}

/** The accuracy that belongs with a question: its math skill, topic or term. */
export function questionAccuracy(question) {
    if (question.mathId) return mathAccuracy(question.mathId);
    if (question.codeWord) return codeWordAccuracy(question.codeWord);
    if (question.termId) return termAccuracy(question.termId);
    return toAccuracy(0, 0);
}
