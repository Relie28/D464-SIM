/**
 * Practice problems for the Cost skills in data/math-skills/cost.json.
 * Each key is a skill id. Each function returns a new problem every time it runs.
 */
import { numberQuestions } from '../number-questions/index.js';
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber, formatMoney } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const costProblems = {
    /* Total cost */
    tc: [numberQuestions[18][3]],

    /* Break-even point */
    be: [numberQuestions[18][4]],

    /* Make or buy */
    mb: [numberQuestions[18][5]],

    /* Landed cost */
    lc: [
        () => {
            const price = randomStep(10, 40, 5);
            const dutyRate = pickOne([0.05, 0.1, 0.2]);
            const units = pickOne([100, 200, 500]);
            const freightPerUnit = randomStep(1, 4);
            const landedCost = price + freightPerUnit + price * dutyRate;
            return makeNumberQuestion({
                question: `You import ${units} fans at ${formatMoney(price)} each. Duty is ${dutyRate * 100}% of the price, and freight for all of them is ${formatMoney(freightPerUnit * units)}. What does each fan really cost you?`,
                answer: landedCost,
                mistakes: [
                    {
                        value: price,
                        why: 'That’s only the purchase price.',
                    },
                    {
                        value: price + price * dutyRate,
                        why: 'Leaves out freight.',
                    },
                    {
                        value: price + freightPerUnit,
                        why: 'Leaves out duty.',
                    },
                    {
                        value: price + freightPerUnit * units,
                        why: 'Adds the whole freight bill to one fan.',
                    },
                ],
                format: (value) => '$' + formatNumber(value, 2),
                explanation: [
                    `Freight per fan: ${formatMoney(freightPerUnit * units)} ÷ ${units} = ${formatMoney(freightPerUnit)}`,
                    `Duty per fan: ${formatMoney(price)} × ${dutyRate * 100}% = $${formatNumber(price * dutyRate, 2)}`,
                    `${formatMoney(price)} + ${formatMoney(freightPerUnit)} + $${formatNumber(price * dutyRate, 2)} = $${formatNumber(landedCost, 2)}`,
                ],
            });
        },
    ],
};
