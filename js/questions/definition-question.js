/**
 * Level 2: match the term behind a code word with its definition.
 */
import { termById } from '../data.js';
import { makeQuestion } from './make-question.js';
import { getLookalikes, toDefinitionChoices, toNameChoices } from './term-helpers.js';

/** Shows the term and asks for its definition. */
export function makeFindDefinitionQuestion(codeWord) {
    const term = termById[codeWord.termId];
    return makeQuestion(
        {
            ...getSharedDetails(codeWord, term),
            id: 'td' + term.id,
            label: 'FIND THE DEFINITION',
            question: `Which definition fits “${term.name}”?`,
        },
        toDefinitionChoices([term, ...getLookalikes(term)]),
    );
}

/** Shows the definition and asks for the term. */
export function makeNameTermQuestion(codeWord) {
    const term = termById[codeWord.termId];
    return makeQuestion(
        {
            ...getSharedDetails(codeWord, term),
            id: 'dt' + term.id,
            label: 'NAME IT',
            question: `Which term means this? “${term.definition}.”`,
        },
        toNameChoices([term, ...getLookalikes(term)]),
    );
}

function getSharedDetails(codeWord, term) {
    return {
        codeWord: codeWord.number,
        termId: term.id,
        kind: 'keyword',
        level: 2,
        explanation: `${term.name}: ${term.definition}.`,
    };
}
