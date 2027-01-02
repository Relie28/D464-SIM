/**
 * Starts a full 72-question test: a retake of the pre-assessment or a fresh mock.
 */
import { FOCUS_TEST_LENGTH, FOCUS_TEST_SECONDS, MOCK_SECONDS } from '../config.js';
import { codeWords, practiceQuestions, preAssessment } from '../data.js';
import { chance, pickOne, shuffle } from '../helpers/index.js';
import { goTo } from '../navigation/index.js';
import {
    makePreAssessmentQuestion,
    makeScenarioQuestion,
    makeToughQuestion,
    makeQuestion,
    makePracticeQuestion,
    numberQuestions,
} from '../questions/index.js';
import { getRetakeToDrill } from '../sessions/index.js';
import { lastSeen, saveState, state } from '../state/index.js';

/** The levels a mock draws from, in order of preference. */
const MOCK_LEVELS = [4, 5, 3];

/** type is 'retake', 'mock', 'focus', or 'lastThree'. */
export function startMock(type) {
    if (type === 'retake' && getRetakeToDrill()) {
        goTo('mockStart', 'retake');
        return;
    }
    const questions =
        type === 'retake'
            ? makeRetakeQuestions()
            : type === 'focus'
              ? makeFocusQuestions()
              : type === 'lastThree' || type === 'weakThree'
                ? makeLastThreeQuestions()
              : makeMockQuestions();

    state.activeMock = {
        type,
        questions: questions.map((question) => ({ ...question, isNew: isNew(question) })),
        answers: questions.map(() => null),
        selected: null,
        flagged: {},
        index: 0,
        secondsLimit: type === 'focus' || type === 'lastThree' || type === 'weakThree' ? FOCUS_TEST_SECONDS : MOCK_SECONDS,
        secondsLeft: type === 'focus' || type === 'lastThree' || type === 'weakThree' ? FOCUS_TEST_SECONDS : MOCK_SECONDS,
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

/** The original broad 81-question missed-concepts retake. */
function makeFocusQuestions() {
    const weakNumbers = new Set([
        17, 18, 21, 24, 25, 26, 27, 29, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47,
        66, 67, 68, 69, 70, 71, 72,
    ]);
    const targetTerms = new Set(['takt', 'vertint', 'backint', 'forint', 'aggp']);
    const targetEntries = shuffle(
        practiceQuestions.filter(
            (entry) =>
                weakNumbers.has(entry.codeWord) ||
                entry.termIds?.some((termId) => targetTerms.has(termId)),
        ),
    ).sort((a, b) => b.level - a.level);
    const broadEntries = shuffle(
        practiceQuestions.filter((entry) => !targetEntries.includes(entry)),
    ).sort((a, b) => b.level - a.level);
    const pool = [
        ...targetEntries.map((entry) => makePracticeQuestion(entry)),
        ...broadEntries.map((entry) => makePracticeQuestion(entry)),
        ...disaggregationTemplates(),
        ...shuffle(preAssessment).map(({ number }) => makePreAssessmentQuestion(number)),
    ];
    const unique = [];
    const seen = new Set();
    for (const question of pool) {
        if (unique.length >= FOCUS_TEST_LENGTH) break;
        const key = question.id ?? question.question;
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(question);
        }
    }
    while (unique.length < FOCUS_TEST_LENGTH) {
        const source = pool[unique.length % pool.length];
        unique.push({ ...source, id: `${source.id ?? source.question}-focus-${unique.length}` });
    }
    return shuffle(unique);
}

function disaggregationTemplates() {
    return [
        makeQuestion(
            {
                id: 'focus-disaggregation-1',
                codeWord: 26,
                kind: 'understanding',
                level: 5,
                question: 'An operations team has a 12-month aggregate production plan for product families. What turns that plan into specific items and dates?',
                explanation: 'Disaggregation converts an aggregate plan into a master production schedule with item-level quantities and timing.',
            },
            [
                { text: 'Create a master production schedule' },
                { text: 'Choose a transportation mode', why: 'Transportation executes delivery; it does not translate product families into item schedules.' },
                { text: 'Set the economic order quantity', why: 'EOQ sizes replenishment orders; it does not disaggregate the annual plan.' },
                { text: 'Define corporate social responsibility goals', why: 'CSR is governance, not a production-scheduling step.' },
            ],
        ),
        makeQuestion(
            {
                id: 'focus-disaggregation-2',
                codeWord: 26,
                kind: 'understanding',
                level: 4,
                question: 'Which statement best distinguishes aggregate planning from disaggregation?',
                explanation: 'Aggregate planning sets family-level output and resources; disaggregation creates the item-level schedule and due dates.',
            },
            [
                { text: 'Aggregate planning is broad; disaggregation makes it specific to end items' },
                { text: 'Both plans specify exact customer orders', why: 'Aggregate plans do not specify exact end-item quantities by date.' },
                { text: 'Disaggregation determines corporate policy', why: 'Disaggregation is an operational planning step, not policy formation.' },
                { text: 'Aggregate planning replaces the master schedule', why: 'The aggregate plan feeds, but does not replace, the master schedule.' },
            ],
        ),
    ];
}

/** An 81-question retake focused on the last three sections: C3, C4, and C5. */
function makeLastThreeQuestions() {
    const distribution = [
        { competency: 'C3', count: 34 },
        { competency: 'C4', count: 34 },
        { competency: 'C5', count: 13 },
    ];
    return shuffle(
        distribution.flatMap(({ competency, count }) =>
            makeCompetencyFocusQuestions(competency, count),
        ),
    );
}

function makeCompetencyFocusQuestions(competency, count) {
    const numbers = codeWords
        .filter((entry) => entry.competency === competency)
        .map((entry) => entry.number);
    const entries = shuffle(practiceQuestions.filter((entry) => numbers.includes(entry.codeWord)));
    const questions = [];
    const seen = new Set();

    for (const number of shuffle(numbers)) {
        const entry = shuffle(entries.filter((item) => item.codeWord === number))[0];
        if (!entry) continue;
        const question = makePracticeQuestion(entry);
        questions.push(question);
        seen.add(question.id);
    }

    for (let position = questions.length; position < count; position += 1) {
        const entry = entries[position % entries.length];
        if (!entry) break;
        const question = makePracticeQuestion(entry);
        const key = question.id ?? question.question;
        questions.push(seen.has(key)
            ? { ...question, id: `${key}-focus-${competency}-${position}` }
            : question);
        seen.add(key);
    }

    return questions;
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
