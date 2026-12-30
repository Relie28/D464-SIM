/**
 * Practice problems for the Quality skills in data/math-skills/quality.json.
 * Each key is a skill id. Each function returns a new problem every time it runs.
 */
import { numberQuestions } from '../number-questions/index.js';
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const qualityProblems = {
    /* Six Sigma: units and defects */
    ss: [numberQuestions[67][3], numberQuestions[67][4]],

    /* DPMO */
    dp: [numberQuestions[67][5]],

    /* Specification limits */
    sp: [numberQuestions[68][3], numberQuestions[68][4]],

    /* Process capability (Cp) */
    cp: [numberQuestions[68][5]],

    /* System reliability */
    rl: [
        () => {
            const firstChance = pickOne([0.9, 0.95, 0.8]);
            const secondChance = pickOne([0.9, 0.95, 0.98]);
            return makeNumberQuestion({
                question: `A machine needs both of its parts to work. Their chances are ${firstChance} and ${secondChance}. What is the chance the machine works?`,
                answer: firstChance * secondChance,
                mistakes: [
                    {
                        value: (firstChance + secondChance) / 2,
                        why: 'That’s the average. Multiply them.',
                    },
                    {
                        value: 1 - (1 - firstChance) * (1 - secondChance),
                        why: 'That’s for a backup, where only one must work.',
                    },
                    {
                        value: Math.min(firstChance, secondChance),
                        why: 'The system is weaker than its weakest part.',
                    },
                ],
                format: (value) => formatNumber(value, 3),
                explanation: [
                    'Both must work, so multiply.',
                    `${firstChance} × ${secondChance} = ${formatNumber(firstChance * secondChance, 3)}`,
                ],
            });
        },
        () => {
            const chanceOneWorks = pickOne([0.8, 0.9, 0.95]);
            return makeNumberQuestion({
                question: `A pump works ${chanceOneWorks * 100}% of the time. An identical backup takes over if it fails. What is the chance that at least one works?`,
                answer: 1 - (1 - chanceOneWorks) ** 2,
                mistakes: [
                    {
                        value: chanceOneWorks * chanceOneWorks,
                        why: 'That’s the chance that both work.',
                    },
                    {
                        value: chanceOneWorks,
                        why: 'That ignores the backup.',
                    },
                    {
                        value: (1 - chanceOneWorks) ** 2,
                        why: 'That’s the chance that both fail.',
                    },
                ],
                format: (value) => formatNumber(value * 100, 2) + '%',
                explanation: [
                    `Chance one fails: ${formatNumber(1 - chanceOneWorks, 2)}`,
                    `Both fail: ${formatNumber(1 - chanceOneWorks, 2)} × ${formatNumber(1 - chanceOneWorks, 2)} = ${formatNumber((1 - chanceOneWorks) ** 2, 4)}`,
                    `1 − ${formatNumber((1 - chanceOneWorks) ** 2, 4)} = ${formatNumber(1 - (1 - chanceOneWorks) ** 2, 4)}`,
                ],
            });
        },
    ],

    /* Mean time between failures (MTBF) */
    mt: [
        () => {
            const breakdowns = randomStep(3, 8);
            const hoursBetweenFailures = randomStep(80, 300, 20);
            const repairHours = randomStep(20, 60, 10);
            const totalHours = breakdowns * hoursBetweenFailures + repairHours;
            return makeNumberQuestion({
                question: `Over ${formatNumber(totalHours)} hours, a machine was down ${repairHours} hours for repairs and broke ${breakdowns} times. What is its mean time between failures?`,
                answer: hoursBetweenFailures,
                mistakes: [
                    {
                        value: totalHours / breakdowns,
                        why: 'Counts the repair hours. Take them out first.',
                    },
                    {
                        value: repairHours / breakdowns,
                        why: 'That’s the mean time to repair.',
                    },
                    {
                        value: totalHours / (breakdowns + 1),
                        why: 'Divide by the number of breakdowns.',
                    },
                ],
                format: (value) => formatNumber(value, 1) + ' h',
                explanation: [
                    `Running: ${formatNumber(totalHours)} − ${repairHours} = ${formatNumber(breakdowns * hoursBetweenFailures)} hours`,
                    `${formatNumber(breakdowns * hoursBetweenFailures)} ÷ ${breakdowns} = ${hoursBetweenFailures} hours`,
                ],
            });
        },
    ],
};
