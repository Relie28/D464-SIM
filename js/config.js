/**
 * Settings you are most likely to change.
 */

/** The score, in percent, that counts as passing. */
export const PASSING_SCORE = 85;

/** Length of a full mock, in seconds. */
export const MOCK_SECONDS = 60 * 60;

/** Length and size of the missed-concepts retake. */
export const FOCUS_TEST_SECONDS = 121 * 60;
export const FOCUS_TEST_LENGTH = 81;

/** Question counts offered on the Short quiz page. The first one is the default. */
export const QUIZ_LENGTHS = [10, 15, 25];

export const LOWEST_LEVEL = 1;
export const HIGHEST_LEVEL = 5;

/** How many answers in a row move you up or down a level. */
export const ANSWERS_TO_CHANGE_LEVEL = 2;

/** Level names, by level number. The first entry is empty because levels start at 1. */
export const LEVEL_NAMES = ['', 'SPOT IT', 'TELL APART', 'SCENARIO', 'TRAP', 'PRESSURE'];
export const WORD_LEVEL_NAMES = ['', 'CLUE', 'DEFINITION', 'REAL LIFE', 'LOOKALIKES', 'TYPE IT'];

/** How sure you were when you locked in an answer. */
export const CONFIDENCE = { RAN_OUT_OF_TIME: 0, GUESS: 1, FAIRLY_SURE: 2, CERTAIN: 3 };
export const CONFIDENCE_LABELS = ['Ran out of time', 'Guess', 'Fairly sure', 'Certain'];

const ONE_DAY = 24 * 60 * 60 * 1000;

/** A question counts as "cold" (a fair test of memory) if you haven't seen it for this long. */
export const COLD_AFTER = 2 * ONE_DAY;

/**
 * What the Ready score needs from each kind of question.
 * answersNeeded: the fewest answers before it can pass.
 * answersCounted: only your most recent answers count, up to this many.
 */
export const READINESS_RULES = {
    keyword: { answersNeeded: 40, answersCounted: 50 },
    understanding: { answersNeeded: 60, answersCounted: 72 },
};

/** The word bank has its own level, like a sixth competency. */
export const WORD_BANK = {
    id: 'wordBank',
    name: 'Word bank',
    shortName: 'Word bank',
    weight: 0,
    color: '#f472b6',
    startingLevel: 2,
};
