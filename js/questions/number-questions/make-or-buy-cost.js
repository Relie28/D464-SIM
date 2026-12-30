/**
 * Fresh-number questions for code word 18: make or buy cost.
 * The keys 3, 4 and 5 are the difficulty levels. Each function returns a new question every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber, formatMoney } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const makeOrBuyCost = {
    3: () => {
        const setupCost = randomStep(2000, 9000, 500);
        const costPerUnit = randomStep(3, 12);
        const units = randomStep(400, 2000, 100);
        return makeNumberQuestion({
            question: `Setting up to make a bracket in-house costs ${formatMoney(setupCost)} once. After that, each bracket costs ${formatMoney(costPerUnit)}. What will ${formatNumber(units)} brackets cost in total?`,
            answer: setupCost + costPerUnit * units,
            mistakes: [
                {
                    value: setupCost + costPerUnit,
                    why: 'Adds the cost of just one unit. Multiply by the quantity first.',
                },
                {
                    value: setupCost * costPerUnit,
                    why: 'Multiplies setup by the unit cost. Setup is paid only once.',
                },
                {
                    value: (setupCost + costPerUnit) * units,
                    why: 'Pays the setup again for every unit.',
                },
                {
                    value: costPerUnit * units,
                    why: 'Leaves out the setup cost.',
                },
            ],
            format: formatMoney,
            explanation: `Pay setup once: ${formatMoney(setupCost)}. Pay per piece: ${formatMoney(costPerUnit)} × ${formatNumber(units)} = ${formatMoney(costPerUnit * units)}. Total ${formatMoney(setupCost + costPerUnit * units)}.`,
        });
    },

    4: () => {
        const unitCost = randomStep(4, 10);
        const savingPerUnit = randomStep(2, 6);
        const breakEvenUnits = randomStep(400, 1500, 100);
        const setupCost = savingPerUnit * breakEvenUnits;
        const supplierPrice = unitCost + savingPerUnit;
        return makeNumberQuestion({
            question: `Making a part yourself takes a ${formatMoney(setupCost)} setup plus ${formatMoney(unitCost)} each. A supplier charges ${formatMoney(supplierPrice)} each with no setup. At what quantity do the two cost the same?`,
            answer: breakEvenUnits,
            mistakes: [
                {
                    value: setupCost / supplierPrice,
                    why: 'Divides by the supplier’s price. Divide by the saving per unit.',
                },
                {
                    value: setupCost / unitCost,
                    why: 'Divides by your unit cost. Divide by the difference between the two prices.',
                },
                {
                    value: setupCost / (supplierPrice + unitCost),
                    why: 'Adds the two prices. You need the gap between them.',
                },
            ],
            format: (value) => formatNumber(value) + ' units',
            explanation: `You save ${formatMoney(supplierPrice)} − ${formatMoney(unitCost)} = ${formatMoney(savingPerUnit)} per unit by making it. ${formatMoney(setupCost)} ÷ ${formatMoney(savingPerUnit)} = ${formatNumber(breakEvenUnits)} units.`,
        });
    },

    5: () => {
        const unitCost = randomStep(4, 9);
        const savingPerUnit = randomStep(2, 5);
        const breakEvenUnits = randomStep(500, 1200, 100);
        const setupCost = savingPerUnit * breakEvenUnits;
        const supplierPrice = unitCost + savingPerUnit;
        const makingIsCheaper = pickOne([true, false]);
        const unitsNeeded = makingIsCheaper
            ? breakEvenUnits + randomStep(200, 600, 100)
            : breakEvenUnits - randomStep(100, 300, 100);
        const costToMake = setupCost + unitCost * unitsNeeded;
        const costToBuy = supplierPrice * unitsNeeded;
        const difference = Math.abs(costToMake - costToBuy);
        const rightChoice = makingIsCheaper ? 'Make it' : 'Buy it';
        const wrongChoice = makingIsCheaper ? 'Buy it' : 'Make it';
        return {
            question: `You need ${formatNumber(unitsNeeded)} units. In-house costs ${formatMoney(setupCost)} up front plus ${formatMoney(unitCost)} each. Outside costs ${formatMoney(supplierPrice)} each. Which is cheaper, and by how much?`,
            correct: `${rightChoice}, by ${formatMoney(difference)}`,
            wrong: [
                {
                    text: `${wrongChoice}, by ${formatMoney(difference)}`,
                    why: 'Right size of difference, wrong option. Compare the two totals again.',
                },
                {
                    text: `${rightChoice}, by ${formatMoney(difference + setupCost)}`,
                    why: 'Right option, wrong amount. Subtract one total from the other.',
                },
                {
                    text: `${wrongChoice}, by ${formatMoney(difference + setupCost)}`,
                    why: 'Wrong option and wrong amount.',
                },
            ],
            explanation: `Make: ${formatMoney(setupCost)} + ${formatMoney(unitCost)} × ${formatNumber(unitsNeeded)} = ${formatMoney(costToMake)}. Buy: ${formatMoney(supplierPrice)} × ${formatNumber(unitsNeeded)} = ${formatMoney(costToBuy)}. Difference ${formatMoney(difference)}.`,
        };
    },
};
