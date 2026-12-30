/**
 * Starts a full 72-question test: a retake of the pre-assessment or a fresh mock.
 */
import { MOCK_SECONDS } from '../config.js';
import { codeWords, practiceQuestions, preAssessment } from '../data.js';
import { chance, pickOne, shuffle } from '../helpers/index.js';
import { goTo } from '../navigation/index.js';
import {
    makePreAssessmentQuestion,
    makeScenarioQuestion,
    makeToughQuestion,
    numberQuestions,
} from '../questions/index.js';
import { getRetakeToDrill } from '../sessions/index.js';
import { lastSeen, saveState, state } from '../state/index.js';

/** The levels a mock draws from, in order of preference. */
const MOCK_LEVELS = [4, 5, 3];

/** type is 'retake' or 'mock'. */
export function startMock(type) {
    if (type === 'retake' && getRetakeToDrill()) {
        goTo('mockStart', 'retake');
        return;
    }
    const questions = type === 'retake' ? makeRetakeQuestions() : makeMockQuestions();

    state.activeMock = {
        type,
        questions: questions.map((question) => ({ ...question, isNew: isNew(question) })),
        answers: questions.map(() => null),
        selected: null,
        flagged: {},
        index: 0,
        secondsLeft: MOCK_SECONDS,
        milliseconds: questions.map(() => 0),
    };
    saveState();
    goTo('mock');
}

const isNew = (question) => Boolean(question.isGenerated || !lastSeen(question.id));

function makeRetakeQuestions() {
    return shuffle(preAssessment).map(({ number }) => makePreAssessmentQuestion(number));
}

/** One question for each of the 72 topics, which keeps WGU's proportions. */
function makeMockQuestions() {
    return shuffle(codeWords).map(({ number }) => makeMockQuestion(number));
}

function makeMockQuestion(number) {
    if (chance(0.4)) {
        const toughQuestion = makeToughQuestion(number);
        if (toughQuestion && !lastSeen(toughQuestion.id)) return { ...toughQuestion, label: undefined };
    }
    const age = (question) => (question.isGenerated ? 0 : lastSeen(question.id));
    const questions = MOCK_LEVELS.map((level) => makeScenarioQuestion(number, level))
        .filter(Boolean)
        .sort((a, b) => age(a) - age(b));
    const newQuestions = questions.filter(isNew);
    return newQuestions.length ? pickOne(newQuestions) : questions[0];
}

/** How many of the 72 topics still have something you haven't seen. */
export function countTopicsWithNewQuestions() {
    return codeWords.filter(
        ({ number }) =>
            numberQuestions[number] ||
            practiceQuestions.some((entry) => entry.codeWord === number && !lastSeen(entry.id)),
    ).length;
}
