/**
 * Checks answers that are typed in. Small spelling mistakes are fine,
 * but the exact name of a different term is not.
 */
import { termById, terms } from '../data.js';
import { simplifyName } from './term-helpers.js';

/** Ignores case, brackets, punctuation and small words such as "the" and "of". */
function simplifyTyping(text) {
    return String(text)
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/\(.*?\)/g, '')
        .replace(/[^a-z0-9 ]/g, ' ')
        .replace(/\b(the|a|an|of)\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/** The fewest single-letter changes that turn one word into another (Levenshtein distance). */
function countLetterChanges(from, to) {
    let previousRow = Array.from({ length: to.length + 1 }, (_, index) => index);
    for (let i = 1; i <= from.length; i++) {
        const row = [i];
        for (let j = 1; j <= to.length; j++) {
            const isSameLetter = from[i - 1] === to[j - 1];
            row[j] = Math.min(
                previousRow[j] + 1,
                row[j - 1] + 1,
                previousRow[j - 1] + (isSameLetter ? 0 : 1),
            );
        }
        previousRow = row;
    }
    return previousRow[to.length];
}

function getAllowedMistakes(name) {
    if (name.length >= 9) return 2;
    return name.length >= 6 ? 1 : 0;
}

function isCloseEnough(typed, name) {
    if (typed === name || typed.replaceAll(' ', '') === name.replaceAll(' ', '')) return true;
    const hasNumber = /\d/.test(name);
    return !hasNumber && countLetterChanges(typed, name) <= getAllowedMistakes(name);
}

function getSimplifiedNames(term) {
    return [term.name, ...(term.aliases ?? [])].map(simplifyTyping).filter(Boolean);
}

/** True if the typed text is a fair match for this term. */
export function matchesTerm(term, text) {
    const typed = simplifyTyping(text);
    if (!typed) return false;

    const names = getSimplifiedNames(term);
    const isAnotherTerm =
        !names.includes(typed) &&
        terms.some((other) => other.id !== term.id && getSimplifiedNames(other).includes(typed));
    return !isAnotherTerm && names.some((name) => isCloseEnough(typed, name));
}

/** True if the typed text answers the question. */
export function isTypedAnswerRight(question, text) {
    const term = termById[question.termId];
    if (!question.asksAcronym) return matchesTerm(term, text);

    // When the question is "What does EOQ stand for?", typing "EOQ" back doesn't count.
    const acronym = simplifyName(term.acronym);
    const meanings = (term.aliases ?? []).filter((alias) => simplifyName(alias) !== acronym);
    const termWithMeaning = { ...term, aliases: [term.acronymMeaning, ...meanings] };
    return simplifyName(text) !== acronym && matchesTerm(termWithMeaning, text);
}
