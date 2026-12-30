/**
 * Fresh-number questions for code word 33: economic order quantity.
 * The keys 3, 4 and 5 are the difficulty levels. Each function returns a new question every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber, formatMoney } from '../../helpers/format.js';
import { pickOne } from '../../helpers/random.js';

export const economicOrderQuantity = {
    3: () => {
        const [demandMultiple, percentGrowth] = pickOne([
            [2, 41],
            [4, 100],
            [9, 200],
        ]);
        return makeNumberQuestion({
            question: `Yearly demand for an item becomes ${demandMultiple} times what it was. Nothing else changes. By about how much should the best order size grow?`,
            answer: percentGrowth,
            mistakes: [
                {
                    value: (demandMultiple - 1) * 100,
                    why: 'Grows as fast as demand. The square root slows it down.',
                },
                {
                    value: percentGrowth / 2,
                    why: 'Too small. Take the square root of the change.',
                },
                {
                    value: demandMultiple * 100,
                    why: 'Forgets the square root entirely.',
                },
                {
                    value: (demandMultiple - 1) * 50,
                    why: 'Check the square root again.',
                },
            ],
            format: (value) => formatNumber(value) + '%',
            explanation: `√${demandMultiple} = ${formatNumber(Math.sqrt(demandMultiple), 2)}, so the order grows by about ${percentGrowth}%.`,
        });
    },

    4: () => {
        const bestOrderSize = pickOne([100, 200, 300, 400]);
        const holdingCost = pickOne([2, 4, 5]);
        const orderCost = pickOne([20, 25, 40, 50]);
        const yearlyDemand = (bestOrderSize * bestOrderSize * holdingCost) / (2 * orderCost);
        return makeNumberQuestion({
            question: `Yearly demand is ${formatNumber(yearlyDemand)} units. Each order costs ${formatMoney(orderCost)} to place, and holding one unit for a year costs ${formatMoney(holdingCost)}. Which order size costs least overall?`,
            answer: bestOrderSize,
            mistakes: [
                {
                    value: bestOrderSize * 2,
                    why: 'Twice the best size. Check the square root.',
                },
                {
                    value: bestOrderSize / 2,
                    why: 'Half the best size. Did you leave out the 2?',
                },
                {
                    value: Math.sqrt((yearlyDemand * orderCost) / holdingCost),
                    why: 'Leaves out the 2 in 2DS.',
                },
                {
                    value: yearlyDemand / 12,
                    why: 'That’s one month of demand, not the EOQ.',
                },
            ],
            format: (value) => formatNumber(value) + ' units',
            explanation: `√(2 × ${formatNumber(yearlyDemand)} × ${orderCost} ÷ ${holdingCost}) = √${formatNumber(bestOrderSize * bestOrderSize)} = ${bestOrderSize}.`,
        });
    },

    5: () => {
        const bestOrderSize = pickOne([200, 300, 400]);
        const holdingCost = pickOne([2, 4]);
        const orderCost = pickOne([25, 40, 50]);
        const yearlyDemand = (bestOrderSize * bestOrderSize * holdingCost) / (2 * orderCost);
        const ordersPerYear = yearlyDemand / bestOrderSize;
        return makeNumberQuestion({
            question: `Yearly demand is ${formatNumber(yearlyDemand)}, each order costs ${formatMoney(orderCost)} and holding costs ${formatMoney(holdingCost)} per unit a year. If you use the best order size, about how many orders do you place a year?`,
            answer: ordersPerYear,
            mistakes: [
                {
                    value: ordersPerYear * 2,
                    why: 'Half the best order size gives twice as many orders.',
                },
                {
                    value: ordersPerYear / 2,
                    why: 'Twice the best order size gives half as many orders.',
                },
                {
                    value: bestOrderSize,
                    why: 'That’s the order size, not the number of orders.',
                },
                {
                    value: yearlyDemand / 12,
                    why: 'That’s demand per month.',
                },
            ],
            format: (value) => formatNumber(value, 1),
            explanation: `EOQ = √(2 × ${formatNumber(yearlyDemand)} × ${orderCost} ÷ ${holdingCost}) = ${bestOrderSize}. ${formatNumber(yearlyDemand)} ÷ ${bestOrderSize} = ${formatNumber(ordersPerYear, 1)} orders.`,
        });
    },
};
