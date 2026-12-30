/**
 * Levels 3 to 5: written scenarios, fresh-number questions and tougher extras.
 */
import { COLD_AFTER, HIGHEST_LEVEL } from '../config.js';
import { codeWordByNumber, practiceQuestions } from '../data.js';
import { chance, sortWithRandomTies } from '../helpers/random.js';
import { lastSeen } from '../state/answers.js';
import { makePracticeQuestion, makeQuestion } from './make-question.js';
import { numberQuestions } from './number-questions/index.js';

/** Puts the questions you haven't seen, or saw longest ago, first. */
function putLeastRecentFirst(entries) {
    return sortWithRandomTies(entries, (entry) => lastSeen(entry.id));
}

/** A question about one code word at one level, or null if there isn't one. */
export function makeScenarioQuestion(number, level) {
    const entry = putLeastRecentFirst(
        practiceQuestions.filter((item) => item.codeWord === number && item.level === level && !item.termIds),
    )[0];
    const makeNumbers = numberQuestions[number]?.[level];

    if (makeNumbers && (!entry || lastSeen(entry.id) || chance(0.6))) {
        return makeFreshNumberQuestion(number, level, makeNumbers());
    }
    return entry ? makePracticeQuestion(entry) : null;
}

function makeFreshNumberQuestion(number, level, content) {
    return makeQuestion(
        {
            id: `g${number}-${level}`,
            isGenerated: true,
            codeWord: number,
            kind: 'understanding',
            level,
            question: content.question,
            explanation: content.explanation,
        },
        [{ text: content.correct }, ...content.wrong],
    );
}

/**
 * A tougher question from the wider subject, or null if they've all been seen lately.
 * With wholeTopic it can come from any code word on the same topic.
 */
export function makeToughQuestion(number, { wholeTopic = false, highestLevel = HIGHEST_LEVEL } = {}) {
    const { topic } = codeWordByNumber[number];
    const isRelated = (entry) =>
        wholeTopic ? codeWordByNumber[entry.codeWord].topic === topic : entry.codeWord === number;

    const entry = putLeastRecentFirst(
        practiceQuestions.filter((item) => item.termIds && item.level <= highestLevel && isRelated(item)),
    )[0];
    if (!entry) return null;

    const seenAt = lastSeen(entry.id);
    if (seenAt && Date.now() - seenAt < COLD_AFTER) return null;

    const isIndustryQuestion = entry.id.startsWith('i');
    return makePracticeQuestion(entry, { label: isIndustryQuestion ? 'INDUSTRY PRACTICE' : 'TOUGH' });
}
