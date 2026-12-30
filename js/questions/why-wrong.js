/**
 * Explains why an option is wrong: the note written for it if there is one,
 * otherwise what that option really means.
 */
import { codeWords } from '../data.js';
import { findTermByAcronymMeaning, findTermByDefinition, findTermByName } from './term-helpers.js';

export function getWhyWrong(question, optionIndex) {
    if (optionIndex === question.correctIndex || question.isTyped) return '';

    const note = question.whyWrong?.[optionIndex];
    if (note) return note;

    const option = question.options[optionIndex];
    if (question.label === 'WHAT DOES IT STAND FOR') {
        const acronymTerm = findTermByAcronymMeaning(option);
        if (acronymTerm) return `That’s ${acronymTerm.acronym}.`;
    }
    const definedTerm = findTermByDefinition(option);
    if (definedTerm) return `That’s the definition of ${definedTerm.name}.`;

    const namedTerm = findTermByName(option);
    if (namedTerm) return `${namedTerm.definition}.`;

    const codeWord = codeWords.find((item) => item.answer === option);
    return codeWord ? `That goes with ${codeWord.clue}.` : '';
}
