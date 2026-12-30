/**
 * Rebuilds the exact questions missed on a retake or mock, for its drill.
 */
import { codeWordByNumber, practiceQuestionByText, preAssessmentByNumber } from '../data.js';
import { makePracticeQuestion, makeQuestion } from './make-question.js';

/** A question from the WGU pre-assessment. */
export function makePreAssessmentQuestion(number) {
    const { question, options, correctIndex } = preAssessmentByNumber[number];
    const wrong = options.filter((_, index) => index !== correctIndex);
    return makeQuestion(
        {
            id: 'p' + number,
            codeWord: Number(number),
            kind: 'understanding',
            level: 3,
            question,
            explanation: codeWordByNumber[number].why,
            cameFrom: 'Pre-assessment question ' + number,
        },
        [options[correctIndex], ...wrong].map((option) => ({ text: option.text, why: option.whyWrong })),
    );
}

export function getMissedQuestions(test) {
    return Object.entries(test.answers)
        .filter(([, answer]) => !answer.isCorrect)
        .map(([number, answer]) =>
            test.type === 'retake' ? makePreAssessmentQuestion(number) : rebuildMockQuestion(number, answer),
        )
        .filter(Boolean);
}

/** Uses the options saved with the mock, or finds the question by its text for older mocks. */
function rebuildMockQuestion(number, answer) {
    const entry = practiceQuestionByText[answer.question];
    const cameFrom = 'Fresh mock';

    if (answer.options && answer.whyWrong) {
        return {
            id: entry?.id ?? `d${number}-${makeTextId(answer.question)}`,
            codeWord: Number(number),
            kind: 'understanding',
            level: entry?.level ?? 4,
            question: answer.question,
            options: answer.options,
            correctIndex: answer.correctIndex,
            whyWrong: answer.whyWrong,
            explanation: answer.explanation,
            termIds: answer.termIds,
            cameFrom,
        };
    }
    return entry ? makePracticeQuestion(entry, { codeWord: Number(number), cameFrom }) : null;
}

/** A short id worked out from the text, so the same question always gets the same id. */
function makeTextId(text) {
    let hash = 5381;
    for (const character of text) hash = ((hash * 33) ^ character.charCodeAt(0)) >>> 0;
    return hash.toString(36);
}
