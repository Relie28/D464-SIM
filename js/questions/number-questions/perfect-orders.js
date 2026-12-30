/**
 * Fresh-number questions for code word 40: perfect orders.
 * The keys 3, 4 and 5 are the difficulty levels. Each function returns a new question every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber, formatPercent } from '../../helpers/format.js';
import { pickOne } from '../../helpers/random.js';

export const perfectOrders = {
    3: () => {
        const totalOrders = pickOne([500, 1000, 2000]);
        const notShipped = totalOrders * pickOne([0.04, 0.05, 0.1]);
        const late = totalOrders * pickOne([0.06, 0.08, 0.12]);
        return makeNumberQuestion({
            question: `Of ${formatNumber(totalOrders)} orders, ${formatNumber(notShipped)} never shipped because stock ran out and ${formatNumber(late)} others arrived late. What share went perfectly?`,
            answer: (totalOrders - notShipped - late) / totalOrders,
            mistakes: [
                {
                    value: (totalOrders - notShipped) / totalOrders,
                    why: 'Forgets the late orders.',
                },
                {
                    value: (totalOrders - late) / totalOrders,
                    why: 'Forgets the orders that never shipped.',
                },
                {
                    value: (notShipped + late) / totalOrders,
                    why: 'That’s the share that went wrong.',
                },
            ],
            format: formatPercent,
            explanation: `${formatNumber(totalOrders)} − ${formatNumber(notShipped)} − ${formatNumber(late)} = ${formatNumber(totalOrders - notShipped - late)}. ÷ ${formatNumber(totalOrders)} = ${formatPercent((totalOrders - notShipped - late) / totalOrders)}.`,
        });
    },

    4: () => {
        const totalOrders = pickOne([500, 1000]);
        const late = totalOrders * 0.08;
        const damaged = totalOrders * 0.06;
        const both = totalOrders * 0.02;
        return makeNumberQuestion({
            question: `Out of ${formatNumber(totalOrders)} orders, ${late} were late and ${damaged} were damaged. ${both} of those were both late and damaged. What share had no problem at all?`,
            answer: (totalOrders - late - damaged + both) / totalOrders,
            mistakes: [
                {
                    value: (totalOrders - late - damaged) / totalOrders,
                    why: 'Counts the orders with both problems twice.',
                },
                {
                    value: (totalOrders - late) / totalOrders,
                    why: 'Counts only the late orders.',
                },
                {
                    value: (totalOrders - late - damaged - both) / totalOrders,
                    why: 'Subtracts the overlap instead of adding it back.',
                },
            ],
            format: formatPercent,
            explanation: `Don't count the ${both} twice: ${late} + ${damaged} − ${both} = ${late + damaged - both} bad orders. ${totalOrders - late - damaged + both} ÷ ${formatNumber(totalOrders)} = ${formatPercent((totalOrders - late - damaged + both) / totalOrders)}.`,
        });
    },

    5: () => {
        const totalOrders = pickOne([400, 800, 1000]);
        const goal = 0.95;
        const problemOrders = totalOrders * pickOne([0.1, 0.12, 0.15]);
        const problemsToRemove = problemOrders - totalOrders * (1 - goal);
        return makeNumberQuestion({
            question: `${formatNumber(totalOrders)} orders went out last month and ${formatNumber(problemOrders)} had a problem. To reach ${formatPercent(goal)} perfect at the same volume, how many problems must be removed?`,
            answer: problemsToRemove,
            mistakes: [
                {
                    value: problemOrders,
                    why: 'That removes every problem. You only need to reach the goal.',
                },
                {
                    value: totalOrders * (1 - goal),
                    why: 'That’s how many problems are allowed.',
                },
                {
                    value: problemsToRemove / 2,
                    why: 'Only halfway to the goal.',
                },
            ],
            format: (value) => formatNumber(value),
            explanation: `${formatPercent(goal)} allows ${formatNumber(totalOrders * (1 - goal))} problems. ${formatNumber(problemOrders)} − ${formatNumber(totalOrders * (1 - goal))} = ${formatNumber(problemsToRemove)}.`,
        });
    },
};
