/**
 * Sort it: a real example, and which category it belongs to.
 */
import { termById } from '../data.js';
import { sortWithRandomTies } from '../helpers/random.js';
import { lastSeen } from '../state/answers.js';
import { makeQuestion } from './make-question.js';

export const getSortQuestionId = (sortSet, exampleIndex) => `s-${sortSet.id}-${exampleIndex}`;

/** This set isn't on the pre-assessment, so it doesn't count toward a topic. */
const SET_WITHOUT_TOPIC = 'cost';

export function makeSortQuestion(sortSet, exampleIndex) {
    const example = sortSet.examples[exampleIndex];
    const right = sortSet.categories.find((category) => category.id === example.category);
    const wrong = sortSet.categories.filter((category) => category !== right);

    return makeQuestion(
        {
            id: getSortQuestionId(sortSet, exampleIndex),
            codeWord: sortSet.id === SET_WITHOUT_TOPIC ? undefined : sortSet.codeWord,
            topicNumber: sortSet.codeWord,
            sortTermId: right.id,
            kind: 'understanding',
            level: 3,
            label: 'SORT IT',
            question: `${example.text}. ${sortSet.question}`,
            explanation: example.why,
        },
        [{ text: right.name }, ...wrong.map(toWrongChoice)],
    );
}

function toWrongChoice(category) {
    const term = termById[category.id];
    return { text: category.name, why: term ? `${term.definition}.` : '' };
}

/** Example numbers for a set, starting with the ones you haven't seen lately. */
export function getExampleOrder(sortSet) {
    const numbers = sortSet.examples.map((_, index) => index);
    return sortWithRandomTies(numbers, (index) => lastSeen(getSortQuestionId(sortSet, index)));
}
