/**
 * Math lab problems.
 */
import { pickOne } from '../helpers/random.js';
import { makeQuestion } from './make-question.js';
import { mathProblems } from './math-problems/index.js';

/** Splits an explanation into steps where a new calculation begins. */
const BETWEEN_STEPS = /(?<=\.) (?=[A-Z$√÷(\d])/;

/** Makes a problem for a skill. problemNumber picks a certain kind of problem; leave it out for a random one. */
export function makeMathQuestion(skill, problemNumber) {
    const makers = mathProblems[skill.id];
    const makeProblem = problemNumber === undefined ? pickOne(makers) : makers[problemNumber];
    const problem = makeProblem();
    const { explanation } = problem;

    return makeQuestion(
        {
            id: 'm-' + skill.id,
            isGenerated: true,
            mathId: skill.id,
            codeWord: skill.countsForCodeWord ? skill.codeWord : undefined,
            topicNumber: skill.codeWord,
            kind: 'understanding',
            level: 4,
            label: 'MATH',
            question: problem.question,
            explanation: Array.isArray(explanation) ? explanation : explanation.split(BETWEEN_STEPS),
        },
        [{ text: problem.correct }, ...problem.wrong],
    );
}

export function countProblemKinds(skill) {
    return mathProblems[skill.id].length;
}
