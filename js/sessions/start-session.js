/**
 * Starts each kind of session. Drills are in drill.js.
 */
import { QUIZ_LENGTHS } from '../config.js';
import { competencyIds, sortSets } from '../data.js';
import { shuffle } from '../helpers/index.js';
import { goTo } from '../navigation/index.js';
import { getExampleOrder } from '../questions/index.js';
import { openSession } from '../state/index.js';
import { createSession, saveCurrentSession, session } from './current-session.js';
import { startDrill } from './drill.js';
import { chooseNextQuestion } from './next-question.js';

const WORD_TEST_LENGTH = 15;
const MIXED_MATH_LENGTH = 10;
const SKILL_PRACTICE_LENGTH = 6;
const MIXED_SORT_LENGTH = 15;
const SORT_SET_LENGTH = 10;

function begin(kind, total, details) {
    openSession();
    createSession(kind, total, details);
    chooseNextQuestion();
    saveCurrentSession();
    goTo('session');
}

/** onlyCodeWords limits the quiz to certain topics. isTough skips everything below level 4. */
export function startQuiz({
    length = QUIZ_LENGTHS[0],
    competencies = competencyIds,
    onlyCodeWords = null,
    isTough = false,
} = {}) {
    begin('quiz', length, {
        competencies: [...competencies],
        onlyCodeWords,
        isTough,
        pairedCodeWord: null,
    });
}

export function startWordTest() {
    begin('words', WORD_TEST_LENGTH);
}

/** Practices one skill, or a mix when no skill is given. */
export function startMathPractice(skill) {
    begin('math', skill ? SKILL_PRACTICE_LENGTH : MIXED_MATH_LENGTH, { skill });
}

/** Practices one set of examples, or a mix when no set is given. */
export function startSortPractice(sortSet) {
    const deck = sortSet ? pickExamples(sortSet, SORT_SET_LENGTH) : pickMixedExamples();
    begin('sort', deck.length, { sortSet, deck: shuffle(deck) });
}

function pickExamples(sortSet, count) {
    return getExampleOrder(sortSet)
        .slice(0, count)
        .map((exampleIndex) => ({ sortSet, exampleIndex }));
}

function pickMixedExamples() {
    return shuffle(sortSets.flatMap((sortSet) => pickExamples(sortSet, 2))).slice(0, MIXED_SORT_LENGTH);
}

/** Starts another session like the one that just ended. */
export function repeatSession() {
    const { kind, total, competencies, isTough, skill, sortSet, allQuestions, name } = session;
    if (kind === 'drill') startDrill(allQuestions, name);
    else if (kind === 'words') startWordTest();
    else if (kind === 'math') startMathPractice(skill);
    else if (kind === 'sort') startSortPractice(sortSet);
    else startQuiz({ length: QUIZ_LENGTHS.includes(total) ? total : undefined, competencies, isTough });
}
