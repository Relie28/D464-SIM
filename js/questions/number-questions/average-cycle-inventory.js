/**
 * Fresh-number questions for code word 38: average cycle inventory.
 * The keys 3, 4 and 5 are the difficulty levels. Each function returns a new question every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber, formatMoney } from '../../helpers/format.js';
import { randomStep } from '../../helpers/random.js';

export const averageCycleInventory = {
    3: () => {
        const lotSize = randomStep(200, 1200, 100);
        const dailySales = randomStep(40, 180, 20);
        const price = randomStep(3, 15);
        return makeNumberQuestion({
            question: `A shop sells about ${dailySales} jars a day at ${formatMoney(price)} each and restocks ${formatNumber(lotSize)} at a time. On average, how many jars from those deliveries are on hand?`,
            answer: lotSize / 2,
            mistakes: [
                {
                    value: lotSize,
                    why: 'That’s the full lot. Stock falls from full to zero, so halve it.',
                },
                {
                    value: dailySales,
                    why: 'That’s daily sales, an extra number.',
                },
                {
                    value: dailySales / 2,
                    why: 'Halves daily sales. Halve the lot.',
                },
                {
                    value: lotSize / dailySales,
                    why: 'That’s how many days a lot lasts.',
                },
            ],
            format: (value) => formatNumber(value, 1),
            explanation: `Lot ÷ 2 = ${formatNumber(lotSize)} ÷ 2 = ${formatNumber(lotSize / 2)}. Price and daily sales are extra numbers.`,
        });
    },

    4: () => {
        const lotSize = randomStep(200, 1000, 100);
        const safetyStock = randomStep(30, 120, 10);
        return makeNumberQuestion({
            question: `A store orders ${formatNumber(lotSize)} units at a time and always keeps ${safetyStock} extra just in case. What is its average total stock?`,
            answer: lotSize / 2 + safetyStock,
            mistakes: [
                {
                    value: lotSize / 2,
                    why: 'Leaves out the extra units kept just in case.',
                },
                {
                    value: lotSize + safetyStock,
                    why: 'Forgets to halve the lot.',
                },
                {
                    value: (lotSize + safetyStock) / 2,
                    why: 'Halves the extra units too. They’re always there.',
                },
                {
                    value: lotSize / 2 - safetyStock,
                    why: 'Subtracts the extra units instead of adding them.',
                },
            ],
            format: (value) => formatNumber(value),
            explanation: `Lot ÷ 2 = ${formatNumber(lotSize / 2)}, plus ${safetyStock} safety stock = ${formatNumber(lotSize / 2 + safetyStock)}. The cushion isn't halved.`,
        });
    },

    5: () => {
        const lotSize = randomStep(400, 1200, 200);
        const holdingCost = randomStep(2, 6);
        const saving = ((lotSize / 2) * holdingCost) / 2;
        return makeNumberQuestion({
            question: `Lots of ${formatNumber(lotSize)} are cut in half. Holding one unit for a year costs ${formatMoney(holdingCost)}. How much yearly holding cost is saved?`,
            answer: saving,
            mistakes: [
                {
                    value: (lotSize / 2) * holdingCost,
                    why: 'That’s the old total holding cost, not the saving.',
                },
                {
                    value: lotSize * holdingCost,
                    why: 'Uses the full lot, not the average.',
                },
                {
                    value: saving / 2,
                    why: 'Half of the real saving.',
                },
            ],
            format: formatMoney,
            explanation: `Average stock falls from ${formatNumber(lotSize / 2)} to ${formatNumber(lotSize / 4)}. ${formatNumber(lotSize / 4)} × ${formatMoney(holdingCost)} = ${formatMoney(saving)} saved.`,
        });
    },
};
