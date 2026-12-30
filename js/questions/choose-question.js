/**
 * Chooses a question for one topic at one level, mixing in variety as the levels rise.
 */
import { COLD_AFTER } from '../config.js';
import { codeWordByNumber, mathSkills, sortSets } from '../data.js';
import { chance, pickOne } from '../helpers/random.js';
import { lastSeen } from '../state/answers.js';
import { makeClueQuestion } from './clue-question.js';
import { makeFindDefinitionQuestion, makeNameTermQuestion } from './definition-question.js';
import { makeMathQuestion } from './math-question.js';
import { makeScenarioQuestion, makeToughQuestion } from './scenario-question.js';
import { getExampleOrder, getSortQuestionId, makeSortQuestion } from './sort-question.js';

export function chooseQuestion(number, level, isTough) {
    return (
        maybeTough(number, level, isTough) ??
        maybeSort(number, level, isTough) ??
        maybeMath(number, level) ??
        chooseStandard(number, level)
    );
}

const isCold = (questionId) => Date.now() - lastSeen(questionId) > COLD_AFTER;

function maybeTough(number, level, isTough) {
    if (level < 3 || !chance(isTough ? 0.55 : 0.35)) return null;
    return makeToughQuestion(number, { wholeTopic: true, highestLevel: level === 3 ? 4 : 5 });
}

function maybeSort(number, level, isTough) {
    if (level !== 3 || isTough || !chance(0.3)) return null;
    const sortSet = sortSets.find((set) => set.codeWord === number && set.id !== 'cost');
    if (!sortSet) return null;

    const exampleIndex = getExampleOrder(sortSet)[0];
    return isCold(getSortQuestionId(sortSet, exampleIndex)) ? makeSortQuestion(sortSet, exampleIndex) : null;
}

/** Adds math from the wider topic that the pre-assessment didn't cover. */
function maybeMath(number, level) {
    if (level < 4 || !chance(0.2)) return null;
    const { topic } = codeWordByNumber[number];
    const skills = mathSkills.filter(
        (skill) => codeWordByNumber[skill.codeWord].topic === topic && !skill.countsForCodeWord,
    );
    return skills.length ? { ...makeMathQuestion(pickOne(skills)), level } : null;
}

function chooseStandard(number, level) {
    const codeWord = codeWordByNumber[number];
    if (level === 1) return makeClueQuestion(codeWord);
    if (level === 2)
        return chance(0.5) ? makeNameTermQuestion(codeWord) : makeFindDefinitionQuestion(codeWord);

    const question = makeScenarioQuestion(number, level);
    if (question && (question.isGenerated || isCold(question.id))) return question;

    return (
        findUnseenNearby(number, level) ??
        question ??
        makeScenarioQuestion(number, 3) ??
        makeScenarioQuestion(number, 4)
    );
}

/** Looks one level up and down, then two, for a question you haven't seen. */
function findUnseenNearby(number, level) {
    for (const nearbyLevel of [level + 1, level - 1, level + 2, level - 2]) {
        if (nearbyLevel < 3 || nearbyLevel > 5) continue;
        const question = makeScenarioQuestion(number, nearbyLevel);
        if (question && !question.isGenerated && !lastSeen(question.id)) return question;
    }
    return null;
}
