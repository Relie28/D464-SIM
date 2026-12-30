/**
 * Practice problems for the Inventory skills in data/math-skills/inventory.json.
 * Each key is a skill id. Each function returns a new problem every time it runs.
 */
import { numberQuestions } from '../number-questions/index.js';
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber, formatMoney } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const inventoryProblems = {
    /* Average cycle inventory */
    ci: [numberQuestions[38][3], numberQuestions[38][4], numberQuestions[38][5]],

    /* Economic order quantity (EOQ) */
    eoq: [numberQuestions[33][4], numberQuestions[33][5]],

    /* EOQ when demand changes */
    eoc: [numberQuestions[33][3]],

    /* Reorder point */
    rop: [
        () => {
            const dailySales = randomStep(20, 90, 10);
            const leadTimeDays = randomStep(3, 10);
            const safetyStock = pickOne([0, 50, 80, 100]);
            const reorderPoint = dailySales * leadTimeDays + safetyStock;
            return makeNumberQuestion({
                question: `A shop sells ${dailySales} a day and waits ${leadTimeDays} days for delivery.${safetyStock ? ` It keeps ${safetyStock} extra just in case.` : ''} At what stock level should it reorder?`,
                answer: reorderPoint,
                mistakes: [
                    {
                        value: safetyStock ? dailySales * leadTimeDays : dailySales * (leadTimeDays + 1),
                        why: safetyStock ? 'Leaves out the extra units.' : 'Counts one day too many.',
                    },
                    {
                        value: dailySales + leadTimeDays + safetyStock,
                        why: 'Adds days to units. Multiply them.',
                    },
                    {
                        value: (dailySales + safetyStock) * leadTimeDays,
                        why: 'Multiplies the extra units too.',
                    },
                    {
                        value: (dailySales * leadTimeDays) / 2,
                        why: 'Halving is for average cycle inventory.',
                    },
                ],
                format: (value) => formatNumber(value) + ' units',
                explanation: [
                    `Used while waiting: ${dailySales} × ${leadTimeDays} = ${dailySales * leadTimeDays}`,
                    safetyStock
                        ? `Add the cushion: ${dailySales * leadTimeDays} + ${safetyStock} = ${reorderPoint}`
                        : 'No safety stock, so that’s the answer.',
                ],
            });
        },
    ],

    /* Inventory turnover */
    it: [
        () => {
            const turns = randomStep(3, 12);
            const averageInventory = randomStep(100, 500, 50) * 1000;
            const costOfGoodsSold = turns * averageInventory;
            const salesRevenue = costOfGoodsSold * 1.5;
            return makeNumberQuestion({
                question: `Sales are ${formatMoney(salesRevenue)}, cost of goods sold is ${formatMoney(costOfGoodsSold)} and average inventory is ${formatMoney(averageInventory)}. How many times does inventory turn over?`,
                answer: turns,
                mistakes: [
                    {
                        value: turns * 1.5,
                        why: 'Uses sales. Use cost of goods sold.',
                    },
                    {
                        value: 365 / turns,
                        why: 'That’s days of stock, not turns.',
                    },
                    {
                        value: turns / 2,
                        why: 'Recheck the division.',
                    },
                ],
                format: (value) => formatNumber(value, 1),
                explanation: [
                    'Ignore sales revenue.',
                    `${formatMoney(costOfGoodsSold)} ÷ ${formatMoney(averageInventory)} = ${turns}`,
                ],
            });
        },
    ],

    /* Days of supply */
    ds: [
        () => {
            const dailyUse = randomStep(15, 60, 5);
            const daysOfSupply = randomStep(6, 25);
            const stock = dailyUse * daysOfSupply;
            return makeNumberQuestion({
                question: `You have ${formatNumber(stock)} masks and use ${dailyUse} a day. How many days will they last?`,
                answer: daysOfSupply,
                mistakes: [
                    {
                        value: stock * dailyUse,
                        why: 'Multiplies. Divide stock by usage.',
                    },
                    {
                        value: daysOfSupply / 2,
                        why: 'Halving is for average cycle inventory.',
                    },
                    {
                        value: daysOfSupply + 7,
                        why: 'Recheck the division.',
                    },
                ],
                format: (value) => formatNumber(value, 1) + ' days',
                explanation: [`${formatNumber(stock)} ÷ ${dailyUse} = ${daysOfSupply}`],
            });
        },
    ],

    /* Net requirements (MRP) */
    mrp: [
        () => {
            const carts = randomStep(90, 200, 10);
            const wheelsPerCart = randomStep(2, 6);
            const onHand = randomStep(20, 90, 10);
            const onOrder = randomStep(10, 60, 10);
            const wheelsNeeded = carts * wheelsPerCart;
            return makeNumberQuestion({
                question: `The plan is ${carts} carts with ${wheelsPerCart} wheels each. There are ${onHand} wheels on the shelf and ${onOrder} already on order. How many more should be ordered?`,
                answer: wheelsNeeded - onHand - onOrder,
                mistakes: [
                    {
                        value: wheelsNeeded,
                        why: 'That’s the total needed. Subtract what you have.',
                    },
                    {
                        value: wheelsNeeded - onHand,
                        why: 'Forgets the wheels already on order.',
                    },
                    {
                        value: carts - onHand,
                        why: 'Forgets that each cart needs several wheels.',
                    },
                    {
                        value: wheelsNeeded + onHand - onOrder,
                        why: 'Adds the stock on the shelf. Subtract it.',
                    },
                ],
                format: (value) => formatNumber(value),
                explanation: [
                    `Needed: ${carts} × ${wheelsPerCart} = ${wheelsNeeded}`,
                    `Subtract on hand: ${wheelsNeeded} − ${onHand} = ${wheelsNeeded - onHand}`,
                    `Subtract on order: ${wheelsNeeded - onHand} − ${onOrder} = ${wheelsNeeded - onHand - onOrder}`,
                ],
            });
        },
    ],

    /* Available-to-promise (ATP) */
    atp: [
        () => {
            const onHand = randomStep(20, 80, 10);
            const beingBuilt = randomStep(40, 120, 10);
            const promised = randomStep(30, onHand + beingBuilt - 20, 5);
            const availableToPromise = onHand + beingBuilt - promised;
            return makeNumberQuestion({
                question: `A shop has ${onHand} chairs and will finish ${beingBuilt} more this week. ${promised} are already promised. How many can be offered to a new buyer?`,
                answer: availableToPromise,
                mistakes: [
                    {
                        value: onHand + beingBuilt,
                        why: 'Forgets the chairs already promised.',
                    },
                    {
                        value: Math.abs(beingBuilt - promised),
                        why: 'Leaves out the stock on hand.',
                    },
                    {
                        value: onHand,
                        why: 'That’s only what’s in stock.',
                    },
                ],
                format: (value) => formatNumber(value),
                explanation: [
                    `${onHand} + ${beingBuilt} = ${onHand + beingBuilt}`,
                    `${onHand + beingBuilt} − ${promised} = ${availableToPromise}`,
                ],
            });
        },
    ],
};
