/**
 * Word bank test questions. The style depends on your word bank level.
 */
import { CONFIDENCE } from '../config.js';
import { terms } from '../data.js';
import { chance, pickWeighted, shuffle } from '../helpers/random.js';
import { getLevel } from '../state/levels.js';
import { state } from '../state/store.js';
import { getChosenTerms, wordFilter } from '../state/word-filter.js';
import { makeQuestion } from './make-question.js';
import {
    getLookalikes,
    getUnrelatedTerms,
    simplifyName,
    toDefinitionChoices,
    toNameChoices,
} from './term-helpers.js';

/** Picks a term, mostly ones you miss, and makes a question. usedIds is a Set of terms already asked. */
export function makeWordQuestion(usedIds) {
    const term = pickTerm(usedIds);
    usedIds.add(term.id);

    const level = getLevel('wordBank');
    const details = { termId: term.id, kind: 'keyword', level, isWordBank: true };
    const asksAcronym = term.acronym && (wordFilter.category === 'acronym' || chance(0.25));
    return asksAcronym ? makeAcronymQuestion(term, details) : makeTermQuestion(term, details);
}

function pickTerm(usedIds) {
    const weights = getTermWeights();
    let available = getChosenTerms().filter((term) => !usedIds.has(term.id));
    if (!available.length) {
        usedIds.clear();
        available = getChosenTerms();
    }
    return pickWeighted(
        available,
        (term) => (weights[term.id] ?? 1) * (term.onPreAssessment ? 2 : 1) * (term.startHere ? 1.6 : 1),
    );
}

/** Terms you miss get a higher weight, and terms you know get a lower one. */
function getTermWeights() {
    const weights = {};
    for (const { termId, isCorrect, confidence, isRepeat } of state.answers) {
        if (!termId || isRepeat) continue;
        const weight = weights[termId] ?? 1;
        if (isCorrect) weights[termId] = weight * (confidence === CONFIDENCE.CERTAIN ? 0.45 : 0.65);
        else weights[termId] = Math.min(8, weight * 2 + 1);
    }
    return weights;
}

/* ---------- Terms ---------- */

/** The wording for each level. */
function makeTermQuestion(term, details) {
    const styles = {
        1: askWithClue,
        2: askForName,
        3: askWithExampleOrDefinition,
        4: askWithLookalikes,
        5: askToType,
    };
    const explanation = `${term.name}: ${term.definition}. For example: ${term.example}`;
    return styles[details.level](term, { ...details, explanation });
}

function askWithClue(term, details) {
    return makeQuestion(
        {
            ...details,
            id: 'k1' + term.id,
            label: 'CLUE',
            question: `Clue: ${term.clue}. Which term fits?`,
        },
        toNameChoices([term, ...getUnrelatedTerms(term)]),
    );
}

function askForName(term, details) {
    return makeQuestion(
        {
            ...details,
            id: 'k2' + term.id,
            label: 'NAME IT',
            question: `Which term means this? “${term.definition}.”`,
        },
        toNameChoices([term, ...getLookalikes(term)]),
    );
}

/** Shows the everyday example about two times in three, unless it gives the answer away. */
function askWithExampleOrDefinition(term, details) {
    const canShowExample = !exampleGivesAwayName(term) && chance(0.65);
    return canShowExample ? askWithExample(term, details) : askForDefinition(term, details);
}

function askWithExample(term, details) {
    return makeQuestion(
        {
            ...details,
            id: 'x3' + term.id,
            label: 'REAL LIFE',
            question: `Which term does this show? “${term.example.replace(/\.$/, '')}.”`,
            explanation: `${term.name}: ${term.definition}.`,
        },
        toNameChoices([term, ...getLookalikes(term)]),
    );
}

function askForDefinition(term, details) {
    return makeQuestion(
        {
            ...details,
            id: 'k3' + term.id,
            label: 'FIND THE DEFINITION',
            question: `Which definition fits “${term.name}”?`,
        },
        toDefinitionChoices([term, ...getLookalikes(term)]),
    );
}

function askWithLookalikes(term, details) {
    return makeQuestion(
        {
            ...details,
            id: 'k4' + term.id,
            label: 'LOOKALIKES',
            question: `Clue: ${term.clue}. Which of these lookalikes is it?`,
        },
        toNameChoices([term, ...getLookalikes(term)]),
    );
}

function askToType(term, details) {
    return makeTypedQuestion({
        ...details,
        id: 'k5' + term.id,
        question: `Type the term: “${term.definition}.”`,
        answer: term.name,
    });
}

/** True when the example uses a main word from the term's own name. */
export function exampleGivesAwayName(term) {
    const example = simplifyName(term.example);
    return [term.name, ...(term.aliases ?? [])].some((name) =>
        simplifyName(name)
            .split(' ')
            .some((word) => word.length > 4 && example.includes(word)),
    );
}

/* ---------- Acronyms ---------- */

function makeAcronymQuestion(term, details) {
    const { level } = details;
    const explanation = `${term.acronym} = ${term.acronymMeaning}. ${term.definition}. For example: ${term.example}`;
    const question = `What does ${term.acronym} stand for?`;

    if (level === 5) {
        return makeTypedQuestion({
            ...details,
            id: 'a5' + term.id,
            question,
            explanation,
            answer: term.acronymMeaning,
            asksAcronym: true,
        });
    }

    const others = getSimilarAcronyms(term);
    const isOddLevel = level % 2 === 1;
    if (isOddLevel) {
        return makeQuestion(
            { ...details, id: 'a1' + term.id, label: 'WHAT DOES IT STAND FOR', question, explanation },
            [term, ...others].map((choice) => ({ text: choice.acronymMeaning })),
        );
    }
    return makeQuestion(
        {
            ...details,
            id: 'a2' + term.id,
            label: 'NAME IT',
            question: `Which acronym means this? “${term.definition}.”`,
            explanation,
        },
        [
            { text: term.acronym },
            ...others.map((other) => ({
                text: other.acronym,
                why: `${other.acronym} = ${other.acronymMeaning}.`,
            })),
        ],
    );
}

/** Three other acronyms, favoring ones with the same first letter, then the same competency. */
function getSimilarAcronyms(term) {
    const others = terms.filter(
        (other) => other.acronym && other.id !== term.id && other.acronymMeaning !== term.acronymMeaning,
    );
    const score = (other) =>
        (other.acronym[0] === term.acronym[0] ? 2 : 0) + (other.competency === term.competency ? 1 : 0);
    return shuffle(others)
        .sort((a, b) => score(b) - score(a))
        .slice(0, 3);
}

/* ---------- Typed answers ---------- */

function makeTypedQuestion({ answer, ...details }) {
    return {
        ...details,
        label: 'TYPE IT',
        isTyped: true,
        options: [answer],
        correctIndex: 0,
        whyWrong: [''],
    };
}
