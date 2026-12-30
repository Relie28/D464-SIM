/**
 * Level 1: a clue from the question, and the idea it should bring to mind.
 */
import { codeWords } from '../data.js';
import { shuffle } from '../helpers/random.js';
import { makeQuestion } from './make-question.js';

export function makeClueQuestion(codeWord) {
    const others = codeWords.filter(
        (other) =>
            other.competency === codeWord.competency &&
            other.number !== codeWord.number &&
            other.answer !== codeWord.answer,
    );
    const wrong = shuffle(others).slice(0, 3);

    return makeQuestion(
        {
            id: 'clue' + codeWord.number,
            codeWord: codeWord.number,
            kind: 'keyword',
            level: 1,
            label: 'CODE WORDS',
            question: `You see this in a question: ${codeWord.clue}. What should come to mind?`,
            explanation: codeWord.why,
        },
        [codeWord, ...wrong].map((choice) => ({ text: choice.answer })),
    );
}
