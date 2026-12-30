/**
 * Which terms are picked on the Word bank page. Word tests and rounds use the same choice.
 */
import { terms } from '../data.js';

export const wordFilter = { category: 'start', search: '', onlyPreAssessment: false };

export const WORD_CATEGORIES = {
    start: 'Start here',
    all: 'All',
    tool: 'Tools',
    keyword: 'Keywords',
    formula: 'Formulas',
    standard: 'Standards',
    acronym: 'Acronyms',
};

function isInCategory(term, category) {
    if (category === 'all') return true;
    if (category === 'start') return term.startHere;
    if (category === 'acronym') return term.acronym;
    return term.category === category;
}

/** The terms in the chosen category. The search box only narrows the list on the page. */
export function getChosenTerms() {
    return terms.filter(
        (term) =>
            isInCategory(term, wordFilter.category) &&
            (!wordFilter.onlyPreAssessment || term.onPreAssessment),
    );
}
