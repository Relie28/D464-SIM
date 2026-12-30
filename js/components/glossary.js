/**
 * "Words in this question": finds known terms in a question and explains them plainly.
 */
import { codeWordByNumber, terms } from '../data.js';
import { escapeHtml, html } from '../helpers/index.js';

const MOST_TERMS_SHOWN = 6;

/** Terms that are also everyday words, so finding them in a question means nothing. */
const EVERYDAY_WORDS = new Set(
    `plan make order air water rail truck speed time focus lot random trend audit source return board
    social supplier retailer owner broker parcel pallet failure plant factory warehouse manufacturer
    shareholder agent manager environmental economic financial consumer legal information transform
    fulfill satisfaction flexibility inventory motion waiting processing productivity differentiation
    requisition setup spreadsheet dashboard excel sponsor hedge obsolete picking`.split(/\s+/),
);

/** Every name to look for, longest first, so "safety stock" is found before "stock". */
const searchableNames = terms
    .flatMap((term) => getNames(term).map((name) => ({ term, name, pattern: makePattern(term, name) })))
    .sort((a, b) => b.name.length - a.name.length);

function getNames(term) {
    const nameWithoutBrackets = term.name.replace(/\(.*?\)/g, '').trim();
    return [nameWithoutBrackets, ...(term.aliases ?? []), term.acronym].filter(
        (name) => name && isWorthFinding(term, name),
    );
}

function isWorthFinding(term, name) {
    if (name.length <= 2 || EVERYDAY_WORDS.has(name.toLowerCase())) return false;
    const hasSeveralParts = /\s|-|\d/.test(name);
    return hasSeveralParts || name === term.acronym || name.length > 7;
}

/** Matches whole words, with or without a plural ending. Short acronyms must match upper and lower case. */
function makePattern(term, name) {
    const isShortAcronym = name === term.acronym && name.length < 6;
    const escapedName = name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    return new RegExp(`(^|[^A-Za-z0-9])${escapedName}(s|es)?(?![A-Za-z0-9])`, isShortAcronym ? '' : 'i');
}

function findTermsIn(question) {
    const text = [question.question, ...question.options].join(' . ');
    const alreadyExplained = new Set([...(question.termIds ?? []), question.termId]);
    if (question.codeWord && !question.termIds) {
        alreadyExplained.add(codeWordByNumber[question.codeWord].termId);
    }

    const found = [];
    for (const { term, pattern } of searchableNames) {
        if (found.length >= MOST_TERMS_SHOWN) break;
        if (alreadyExplained.has(term.id) || !pattern.test(text)) continue;
        alreadyExplained.add(term.id);
        found.push(term);
    }
    return found;
}

export function glossary(question) {
    const found = findTermsIn(question);
    if (!found.length) return '';
    return html`
        <details class="glossary">
            <summary>Words in this question (${found.length})</summary>
            ${found.map(glossaryEntry)}
        </details>
    `;
}

function glossaryEntry({ name, acronym, definition, example }) {
    const showAcronym = acronym && !name.includes(acronym);
    return html`
        <p>
            <b>${escapeHtml(name)}</b>${showAcronym && ` (${escapeHtml(acronym)})`}:
            ${escapeHtml(definition)}.
            <span>${escapeHtml(example)}</span>
        </p>
    `;
}
