/**
 * Works out which of the 72 topics need the most practice.
 */
import { CONFIDENCE } from '../config.js';
import { codeWords, preAssessmentByNumber } from '../data.js';
import { state } from './store.js';

/** How a topic went on the two WGU attempts: solid, fixed, lost or missing. */
export function getWguStatus(number) {
    const { attempt1, attempt2, correctIndex } = preAssessmentByNumber[number];
    const gotFirst = attempt1 === correctIndex;
    const gotSecond = attempt2 === correctIndex;

    if (gotFirst && gotSecond) return 'solid';
    if (gotSecond) return 'fixed';
    if (gotFirst) return 'lost';
    return 'missing';
}

const STARTING_WEIGHTS = { solid: 1, fixed: 3, lost: 5, missing: 7 };
const SAME_WRONG_ANSWER_TWICE = 8;
const LOWEST_WEIGHT = 0.4;
const HIGHEST_WEIGHT = 12;

function getStartingWeight(number) {
    const { attempt1, attempt2 } = preAssessmentByNumber[number];
    const status = getWguStatus(number);
    if (status === 'missing' && attempt1 === attempt2) return SAME_WRONG_ANSWER_TWICE;
    return STARTING_WEIGHTS[status];
}

function adjustWeight(weight, { isCorrect, confidence }) {
    const isCertain = confidence === CONFIDENCE.CERTAIN;
    if (!isCorrect) return Math.min(HIGHEST_WEIGHT, weight * 1.4 + (isCertain ? 2 : 1));
    if (isCertain) return weight * 0.55;
    return confidence === CONFIDENCE.FAIRLY_SURE ? weight * 0.7 : weight;
}

/** Returns code word number -> weight. A higher weight means it should come up more often. */
export function getTopicWeights() {
    const weights = Object.fromEntries(codeWords.map(({ number }) => [number, getStartingWeight(number)]));
    for (const answer of state.answers) {
        if (!answer.codeWord || answer.isRepeat) continue;
        weights[answer.codeWord] = adjustWeight(weights[answer.codeWord], answer);
    }
    for (const number in weights) weights[number] = Math.max(LOWEST_WEIGHT, weights[number]);
    return weights;
}
