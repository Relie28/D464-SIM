/**
 * Decides whether you're ready for the real assessment. All three checks must pass:
 * keywords, understanding, and your latest fresh mock.
 */
import { PASSING_SCORE, READINESS_RULES } from '../config.js';
import { state } from './store.js';

/** These don't prove you're ready, because you know what's coming or have just seen the answer. */
const SOURCES_NOT_COUNTED = ['retake', 'math', 'sort', 'drill'];

export function getReadiness() {
    const keywords = checkQuestions('keyword');
    const understanding = checkQuestions('understanding');
    const mock = checkLatestMock();
    const hasAverage = keywords.percent !== null && understanding.percent !== null;

    return {
        keywords,
        understanding,
        mock,
        average: hasAverage ? (keywords.percent + understanding.percent) / 2 : null,
        isReady: keywords.passed && understanding.passed && mock.passed,
    };
}

function checkQuestions(kind) {
    const { answersNeeded, answersCounted } = READINESS_RULES[kind];
    const answers = state.answers
        .filter(
            (answer) => answer.kind === kind && answer.isCold && !SOURCES_NOT_COUNTED.includes(answer.source),
        )
        .slice(-answersCounted);
    const correct = answers.filter((answer) => answer.isCorrect).length;
    const percent = answers.length ? (correct / answers.length) * 100 : null;
    const stillNeeded = Math.max(0, answersNeeded - answers.length);

    return { percent, stillNeeded, passed: stillNeeded === 0 && percent >= PASSING_SCORE };
}

function checkLatestMock() {
    const mock = state.tests.filter((test) => test.type === 'mock').at(-1);
    if (!mock) return { percent: null, stillNeeded: 0, passed: false };

    const percent = (mock.correct / mock.total) * 100;
    return { percent, stillNeeded: 0, passed: percent >= PASSING_SCORE };
}
