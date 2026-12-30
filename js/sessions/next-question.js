/**
 * Decides which question comes next in a session.
 */
import { codeWordByNumber, codeWords, mathSkills } from '../data.js';
import { pickOne, pickWeighted } from '../helpers/index.js';
import {
    chooseQuestion,
    countProblemKinds,
    makeFindDefinitionQuestion,
    makeMathQuestion,
    makeSortQuestion,
    makeWordQuestion,
} from '../questions/index.js';
import { getLevel, getTopicWeights } from '../state/index.js';
import { session, setQuestion } from './current-session.js';

/** Raising the weights to this power makes weak topics stand out more. */
const FOCUS_ON_WEAK_TOPICS = 1.4;

export function chooseNextQuestion() {
    const makers = {
        quiz: nextQuizQuestion,
        words: () => makeWordQuestion(session.used),
        math: nextMathQuestion,
        sort: nextSortQuestion,
    };
    setQuestion(makers[session.kind]());
}

function nextMathQuestion() {
    const { skill, index } = session;
    if (!skill) return makeMathQuestion(pickOne(mathSkills));
    return makeMathQuestion(skill, index % countProblemKinds(skill));
}

function nextSortQuestion() {
    const { sortSet, exampleIndex } = session.deck[session.index];
    return makeSortQuestion(sortSet, exampleIndex);
}

/** Two in every five quiz questions are a pair: find the definition, then use it. */
function nextQuizQuestion() {
    if (session.pairedCodeWord) return makeSecondOfPair();

    const codeWord = pickCodeWord();
    session.used.add(codeWord.number);

    const startsPair = session.index % 5 === 2 && session.index + 1 < session.total;
    if (startsPair) {
        session.pairedCodeWord = codeWord.number;
        return makeFindDefinitionQuestion(codeWord);
    }
    return chooseQuestion(codeWord.number, getQuizLevel(codeWord, 1), session.isTough);
}

function makeSecondOfPair() {
    const number = session.pairedCodeWord;
    session.pairedCodeWord = null;
    const level = getQuizLevel(codeWordByNumber[number], 3);
    return { ...chooseQuestion(number, level, session.isTough), label: 'NOW USE IT' };
}

function getQuizLevel(codeWord, lowestLevel) {
    return Math.max(session.isTough ? 4 : lowestLevel, getLevel(codeWord.competency));
}

/** Picks a topic at random, favoring the ones you miss. */
function pickCodeWord() {
    const { competencies, onlyCodeWords, used } = session;
    const allowed = codeWords.filter(
        ({ number, competency }) =>
            competencies.includes(competency) && (!onlyCodeWords || onlyCodeWords.includes(number)),
    );
    let available = allowed.filter(({ number }) => !used.has(number));
    if (!available.length) {
        used.clear();
        available = allowed;
    }
    const weights = getTopicWeights();
    return pickWeighted(available, ({ number }) => weights[number] ** FOCUS_ON_WEAK_TOPICS);
}
