/**
 * How many seconds a question gets when the clock is on. 0 means no limit.
 */
import { countWords } from '../helpers/format.js';
import { state } from '../state/store.js';

const SECONDS_BY_LEVEL = { 3: 60, 4: 45, 5: 35 };
const WORD_SECONDS_BY_LEVEL = { 4: 25, 5: 45 };
const SECONDS_PER_WORD = 0.4;
const EXTRA_SECONDS_FOR_MATH = 25;

export function getTimeLimit(question, sessionKind) {
    if (!state.clockOn) return 0;
    if (sessionKind === 'words') return WORD_SECONDS_BY_LEVEL[question.level] ?? 0;
    if (sessionKind !== 'quiz' || question.level < 3) return 0;

    const wordCount = [question.question, ...question.options].reduce(
        (sum, text) => sum + countWords(text),
        0,
    );
    const mathTime = question.isGenerated ? EXTRA_SECONDS_FOR_MATH : 0;
    return Math.round(SECONDS_BY_LEVEL[question.level] + wordCount * SECONDS_PER_WORD + mathTime);
}
