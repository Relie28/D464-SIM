/**
 * Finds terms by name, and picks believable wrong answers.
 */
import { terms } from '../data.js';
import { shuffle } from '../helpers/random.js';

/** Lowercases a name and drops brackets, punctuation and a leading "the", so names can be compared. */
export function simplifyName(name) {
    return String(name)
        .toLowerCase()
        .replace(/^(the|a|an) /, '')
        .replace(/\(.*?\)/g, '')
        .replace(/[^a-z0-9 ]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

const termByName = {};
for (const term of terms) {
    for (const name of [term.name, ...(term.aliases ?? [])]) {
        const key = simplifyName(name);
        if (key) termByName[key] ??= term;
    }
}

export function findTermByName(name) {
    return termByName[simplifyName(name)];
}

export function findTermByDefinition(definition) {
    return terms.find((term) => term.definition === definition);
}

export function findTermByAcronymMeaning(meaning) {
    return terms.find((term) => term.acronymMeaning === meaning);
}

/** Three terms from the same group, which are easy to mix up with this one. */
export function getLookalikes(term) {
    return pickThree(term, (other) => other.lookalikeGroup === term.lookalikeGroup);
}

/** Three terms from other groups, which are easier to rule out. */
export function getUnrelatedTerms(term) {
    return pickThree(term, (other) => other.lookalikeGroup !== term.lookalikeGroup);
}

function pickThree(term, isAllowed) {
    return shuffle(terms.filter((other) => other.id !== term.id && isAllowed(other))).slice(0, 3);
}

/** Turns terms into answer choices that show their names, or their definitions. */
export const toNameChoices = (list) => list.map((term) => ({ text: term.name }));
export const toDefinitionChoices = (list) => list.map((term) => ({ text: term.definition }));
