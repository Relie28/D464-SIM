/**
 * Practice problems for the Delivery and money skills in data/math-skills/delivery-and-money.json.
 * Each key is a skill id. Each function returns a new problem every time it runs.
 */
import { numberQuestions } from '../number-questions/index.js';
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber, formatPercentOneDecimal } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const deliveryAndMoneyProblems = {
    /* Perfect order percentage */
    po: [numberQuestions[40][3], numberQuestions[40][4], numberQuestions[40][5]],

    /* Fill rate */
    fr: [
        () => {
            const unitsWanted = pickOne([200, 400, 500, 1000]);
            const unitsShort = unitsWanted * pickOne([0.03, 0.06, 0.08, 0.12]);
            const fillRate = (unitsWanted - unitsShort) / unitsWanted;
            return makeNumberQuestion({
                question: `Customers wanted ${unitsWanted} units. The store was short by ${formatNumber(unitsShort)}. What was its fill rate?`,
                answer: fillRate,
                mistakes: [
                    {
                        value: unitsShort / unitsWanted,
                        why: 'That’s the share it missed.',
                    },
                    {
                        value: (unitsWanted - unitsShort * 2) / unitsWanted,
                        why: 'Subtracts the shortage twice.',
                    },
                    {
                        value: Math.min(0.995, fillRate + 0.04),
                        why: 'Recheck the subtraction.',
                    },
                ],
                format: formatPercentOneDecimal,
                explanation: [
                    `Shipped: ${unitsWanted} − ${formatNumber(unitsShort)} = ${formatNumber(unitsWanted - unitsShort)}`,
                    `${formatNumber(unitsWanted - unitsShort)} ÷ ${unitsWanted} = ${formatPercentOneDecimal(fillRate)}`,
                ],
            });
        },
    ],

    /* Cash-to-cash cycle */
    cc: [
        () => {
            const inventoryDays = randomStep(20, 70, 5);
            const receivableDays = randomStep(15, 60, 5);
            const payableDays = randomStep(10, Math.min(60, inventoryDays + receivableDays - 10), 5);
            const cashCycle = inventoryDays + receivableDays - payableDays;
            return makeNumberQuestion({
                question: `Stock sits ${inventoryDays} days, customers pay in ${receivableDays} days, and you pay suppliers in ${payableDays} days. How long is your cash tied up?`,
                answer: cashCycle,
                mistakes: [
                    {
                        value: inventoryDays + receivableDays + payableDays,
                        why: 'Adds payables. Subtract them.',
                    },
                    {
                        value: inventoryDays + receivableDays,
                        why: 'Leaves out payables.',
                    },
                    {
                        value: Math.abs(inventoryDays - receivableDays) + payableDays,
                        why: 'Subtracts the wrong one.',
                    },
                ],
                format: (value) => formatNumber(value) + ' days',
                explanation: [
                    `${inventoryDays} + ${receivableDays} = ${inventoryDays + receivableDays}`,
                    `${inventoryDays + receivableDays} − ${payableDays} = ${cashCycle}`,
                ],
            });
        },
    ],
};
