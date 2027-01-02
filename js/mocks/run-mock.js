/**
 * Answering, pausing and scoring a retake or mock.
 */
import { MOCK_SECONDS } from '../config.js';
import { codeWordByNumber, preAssessmentByNumber } from '../data.js';
import { stopTimer } from '../helpers/index.js';
import { currentPage, goTo } from '../navigation/index.js';
import { recordAnswer, saveState, state } from '../state/index.js';

/** What's happening on the current question. It's reset each time one is shown. */
const currentQuestion = { selected: null, shownAt: 0 };

export function showMockQuestion() {
    const { answers, index, selected } = state.activeMock;
    currentQuestion.selected = answers[index]?.selected ?? selected ?? null;
}

export const getSelectedOption = () => currentQuestion.selected;

export function selectMockOption(optionIndex) {
    saveTimeSpent();
    currentQuestion.selected = optionIndex;
    state.activeMock.selected = optionIndex;
    saveState();
}

export function startTimingQuestion() {
    currentQuestion.shownAt = Date.now();
}

/** Adds the time spent on the current question to its total. */
export function saveTimeSpent() {
    const mock = state.activeMock;
    if (!mock || !currentQuestion.shownAt) return;
    mock.milliseconds[mock.index] += Date.now() - currentQuestion.shownAt;
    currentQuestion.shownAt = Date.now();
}

export function pauseMock() {
    saveTimeSpent();
    saveState();
}

/** Saves the mock when you switch to another tab or app. */
export function pauseWhenHidden() {
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && currentPage === 'mock') pauseMock();
    });
}

export function goToMockQuestion(index) {
    saveTimeSpent();
    const mock = state.activeMock;
    mock.index = index;
    mock.selected = mock.answers[index]?.selected ?? null;
    currentQuestion.selected = mock.selected;
    saveState();
    goTo('mock');
}

/** Locks in an answer and moves on. Returns true if every question now has an answer. */
export function answerMockQuestion(confidence) {
    if (currentQuestion.selected === null) return false;
    const { answers, index } = state.activeMock;
    answers[index] = { selected: currentQuestion.selected, confidence };

    goToMockQuestion(getNextIndex(answers, index));
    return answers.every(Boolean);
}

/** After the last question, go back to the first one that was skipped. */
function getNextIndex(answers, index) {
    if (index + 1 < answers.length) return index + 1;
    const firstSkipped = answers.findIndex((answer) => !answer);
    return firstSkipped === -1 ? answers.length - 1 : firstSkipped;
}

export function toggleFlag() {
    const mock = state.activeMock;
    mock.flagged[mock.index] = !mock.flagged[mock.index];
    saveState();
    return mock.flagged[mock.index];
}

export function discardMock() {
    state.activeMock = null;
    saveState();
}

/* ---------- Scoring ---------- */

export function finishMock(ranOutOfTime = false) {
    saveTimeSpent();
    stopTimer();
    const mock = state.activeMock;
    const test = {
        id: Date.now(),
        time: Date.now(),
        type: mock.type,
        correct: 0,
        total: mock.questions.length,
        secondsUsed: Math.round((mock.secondsLimit ?? MOCK_SECONDS) - mock.secondsLeft),
        ranOutOfTime,
        answers: {},
        flagged: mock.questions
            .filter((_, index) => mock.flagged[index])
            .map((question) => question.codeWord),
        byCompetency: {},
    };
    mock.questions.forEach((question, index) => scoreQuestion(test, mock, question, index));

    state.tests.push(test);
    state.activeMock = null;
    saveState();
    goTo('testResult', test.id);
}

function scoreQuestion(test, mock, question, index) {
    const answer = mock.answers[index];
    const isCorrect = answer?.selected === question.correctIndex;
    const confidence = answer?.confidence ?? 0;
    const milliseconds = mock.milliseconds[index];
    const { competency } = codeWordByNumber[question.codeWord];

    const score = (test.byCompetency[competency] ??= { correct: 0, total: 0 });
    score.total += 1;
    if (isCorrect) {
        score.correct += 1;
        test.correct += 1;
    }
    test.answers[question.codeWord] = {
        isCorrect,
        confidence,
        milliseconds: Math.round(milliseconds),
        isNew: question.isNew,
        ...(test.type === 'retake' ? getRetakeDetails(question, answer) : getMockDetails(question, answer)),
    };
    recordAnswer({ question, isCorrect, confidence, milliseconds, source: test.type });
}

/** A retake only needs the option's place in the original list. */
function getRetakeDetails(question, answer) {
    if (!answer) return { picked: null };
    const { options } = preAssessmentByNumber[question.codeWord];
    const pickedText = question.options[answer.selected];
    return { picked: options.findIndex((option) => option.text === pickedText) };
}

/** A mock keeps the whole question, because some are made fresh and exist nowhere else. */
function getMockDetails(question, answer) {
    return {
        picked: answer ? question.options[answer.selected] : null,
        question: question.question,
        correctAnswer: question.options[question.correctIndex],
        explanation: question.explanation,
        termIds: question.termIds,
        options: question.options,
        correctIndex: question.correctIndex,
        whyWrong: question.whyWrong,
    };
}
