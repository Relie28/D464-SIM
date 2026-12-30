/**
 * Every question the app shows is built here, so they all have the same shape:
 *
 * {
 *     id            unique id, used to remember when it was last seen
 *     kind          'keyword' or 'understanding' (the two halves of the Ready score)
 *     level         1 to 5
 *     label         small heading above the question, such as 'FIND THE DEFINITION'
 *     question      the text of the question
 *     options       the answer choices, already shuffled
 *     correctIndex  which option is right
 *     whyWrong      a note for each option saying why it's wrong ('' for none)
 *     explanation   text, or a list of steps
 *
 *     codeWord      the topic (1 to 72) its accuracy counts toward, if any
 *     topicNumber   the topic to show when codeWord isn't set
 *     termId, mathId, termIds, sortTermId   what it's about, if anything
 *     isTyped, isGenerated, isWordBank      set to true when they apply
 * }
 */
import { shuffle } from '../helpers/random.js';

/**
 * Shuffles the choices and returns the finished question.
 * choices is a list of { text, why }. The first one is the right answer.
 */
export function makeQuestion(details, choices) {
    return { ...details, ...arrangeChoices(shuffle(choices), choices[0]) };
}

function arrangeChoices(choices, rightChoice) {
    return {
        options: choices.map((choice) => choice.text),
        correctIndex: choices.indexOf(rightChoice),
        whyWrong: choices.map((choice) => choice.why ?? ''),
    };
}

/** Returns the same question with its options in a new order. */
export function reshuffleOptions(question) {
    if (question.isTyped) return { ...question };

    const choices = question.options.map((text, index) => ({ text, why: question.whyWrong[index] }));
    return { ...question, ...arrangeChoices(shuffle(choices), choices[question.correctIndex]) };
}

/** Builds a question from an entry in data/practice-questions. */
export function makePracticeQuestion(entry, extraDetails = {}) {
    const details = {
        id: entry.id,
        codeWord: entry.codeWord,
        kind: 'understanding',
        level: entry.level,
        question: entry.question,
        explanation: entry.explanation,
        termIds: entry.termIds,
        ...extraDetails,
    };
    return makeQuestion(details, [{ text: entry.correct }, ...entry.wrong]);
}
