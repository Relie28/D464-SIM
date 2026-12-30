/**
 * Checks and records an answer, then moves the session along.
 */
import { CONFIDENCE } from '../config.js';
import { goTo } from '../navigation/index.js';
import { isTypedAnswerRight } from '../questions/index.js';
import { closeSession, recordAnswer, saveState, state, updateLevel } from '../state/index.js';
import {
    getSkillArea,
    isSessionComplete,
    rememberFinishedSession,
    saveCurrentSession,
    session,
} from './current-session.js';
import { recordDrillAnswer, showNextDrillQuestion } from './drill.js';
import { chooseNextQuestion } from './next-question.js';

/** Only quizzes and word tests move your level. In the others you know what's coming. */
const KINDS_THAT_MOVE_LEVELS = ['quiz', 'words'];
const SHORTEST_QUIZ_TO_SAVE = 5;

/** Returns what happened, for the feedback box, or null if nothing was chosen yet. */
export function submitAnswer(confidence, typedText) {
    if (session.isAnswered) return null;

    const { question, selected } = session;
    const ranOutOfTime = confidence === CONFIDENCE.RAN_OUT_OF_TIME;
    const hasAnswer = question.isTyped ? typedText.trim() !== '' : selected !== null;
    if (!hasAnswer && !ranOutOfTime) return null;

    const isRight = question.isTyped
        ? isTypedAnswerRight(question, typedText)
        : selected === question.correctIndex;
    const isCorrect = !ranOutOfTime && isRight;
    const milliseconds = Date.now() - session.shownAt;

    session.isAnswered = true;
    session.answersGiven += 1;
    if (isCorrect) session.answersRight += 1;

    const result = {
        question,
        isCorrect,
        confidence,
        milliseconds,
        selected,
        typedText: question.isTyped ? typedText : undefined,
    };
    const outcome = { ...result, levelChange: 0, isCleared: true };

    if (session.kind === 'drill') {
        outcome.isCleared = recordDrillAnswer(result);
    } else {
        recordAnswer({ ...result, source: session.kind });
        session.results.push(result);
    }
    if (KINDS_THAT_MOVE_LEVELS.includes(session.kind)) {
        outcome.levelChange = updateLevel(getSkillArea(question), isCorrect, confidence);
    }
    session.lastOutcome = outcome;
    saveState();
    saveCurrentSession();
    return outcome;
}

/** Shows the next question, or the results after the last one. */
export function continueSession() {
    if (isSessionComplete()) {
        finishSession();
        return;
    }
    if (session.kind === 'drill') {
        showNextDrillQuestion();
    } else {
        session.index += 1;
        chooseNextQuestion();
    }
    saveCurrentSession();
    goTo('session');
}

export function finishSession() {
    const { kind, total, results } = session;
    const isWorthSaving = (kind === 'quiz' || kind === 'words') && total >= SHORTEST_QUIZ_TO_SAVE;
    if (isWorthSaving) {
        state.tests.push({
            id: Date.now(),
            time: Date.now(),
            type: kind,
            correct: results.filter((result) => result.isCorrect).length,
            total: results.length,
        });
    }
    closeSession();
    rememberFinishedSession();
    goTo('summary');
}
