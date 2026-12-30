/**
 * Fresh-number questions for code word 27: capacity required.
 * The keys 3, 4 and 5 are the difficulty levels. Each function returns a new question every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const capacityRequired = {
    3: () => {
        const minutesPerUnit = randomStep(2, 8);
        const units = randomStep(50, 200, 10);
        const hours = randomStep(
            Math.ceil((minutesPerUnit * units) / 60) + 1,
            Math.ceil((minutesPerUnit * units) / 60) + 4,
        );
        const setupMinutes = hours * 60 - minutesPerUnit * units;
        return makeNumberQuestion({
            question: `Getting a cell ready takes ${setupMinutes} minutes. Each piece then takes ${minutesPerUnit} minutes. How many hours does an order of ${units} pieces need?`,
            answer: hours,
            mistakes: [
                {
                    value: (minutesPerUnit * units) / 60,
                    why: 'Leaves out preparation time.',
                },
                {
                    value: ((setupMinutes + minutesPerUnit) * units) / 60,
                    why: 'Repeats preparation for every piece.',
                },
                {
                    value: setupMinutes / 60 + minutesPerUnit,
                    why: 'Counts only one piece.',
                },
                {
                    value: (setupMinutes * 2 + minutesPerUnit * units) / 60,
                    why: 'Counts preparation twice.',
                },
            ],
            format: (value) => formatNumber(value, 1) + ' hours',
            explanation: `${setupMinutes} + ${minutesPerUnit} × ${units} = ${formatNumber(hours * 60)} minutes. ÷ 60 = ${hours} hours.`,
        });
    },

    4: () => {
        const minutesPerUnit = randomStep(2, 6);
        const unitsPerOrder = randomStep(60, 150, 10);
        const setupMinutes = randomStep(30, 120, 10);
        const orders = randomStep(2, 4);
        const totalMinutes = orders * setupMinutes + minutesPerUnit * unitsPerOrder * orders;
        return makeNumberQuestion({
            question: `A shop must run ${orders} separate orders of ${unitsPerOrder} units. Each order needs its own ${setupMinutes}-minute preparation, and each unit takes ${minutesPerUnit} minutes. How many minutes in total?`,
            answer: totalMinutes,
            mistakes: [
                {
                    value: setupMinutes + minutesPerUnit * unitsPerOrder * orders,
                    why: 'Counts preparation once. It happens before every order.',
                },
                {
                    value: setupMinutes + minutesPerUnit * unitsPerOrder,
                    why: 'That’s only one order.',
                },
                {
                    value: orders * (setupMinutes + minutesPerUnit) * unitsPerOrder,
                    why: 'Repeats preparation for every unit.',
                },
                {
                    value: minutesPerUnit * unitsPerOrder * orders,
                    why: 'Leaves out preparation time.',
                },
            ],
            format: (value) => formatNumber(value) + ' min',
            explanation: `Preparation happens ${orders} times: ${orders} × ${setupMinutes} = ${orders * setupMinutes}. Work: ${orders} × ${unitsPerOrder} × ${minutesPerUnit} = ${formatNumber(orders * unitsPerOrder * minutesPerUnit)}. Total ${formatNumber(totalMinutes)}.`,
        });
    },

    5: () => {
        const minutesPerUnit = pickOne([2, 3, 4, 5]);
        const setupMinutes = randomStep(40, 120, 20);
        const roughUnits = randomStep(60, 120, 10);
        const availableMinutes = Math.ceil((setupMinutes + minutesPerUnit * roughUnits) / 60) * 60;
        const largestLot = Math.floor((availableMinutes - setupMinutes) / minutesPerUnit);
        return makeNumberQuestion({
            question: `A cell is open for ${availableMinutes} minutes. Preparation takes ${setupMinutes} minutes and each unit takes ${minutesPerUnit} minutes. What is the largest single lot it can finish?`,
            answer: largestLot,
            mistakes: [
                {
                    value: availableMinutes / minutesPerUnit,
                    why: 'Forgets to take preparation out first.',
                },
                {
                    value: (availableMinutes + setupMinutes) / minutesPerUnit,
                    why: 'Adds preparation instead of subtracting it.',
                },
                {
                    value: (availableMinutes - setupMinutes) / (minutesPerUnit + 1),
                    why: 'Uses the wrong time per unit.',
                },
                {
                    value: availableMinutes / (setupMinutes + minutesPerUnit),
                    why: 'Repeats preparation for every unit.',
                },
            ],
            format: (value) => formatNumber(Math.floor(value)) + ' units',
            explanation: `Take preparation out first: ${availableMinutes} − ${setupMinutes} = ${availableMinutes - setupMinutes} minutes. ÷ ${minutesPerUnit} = ${formatNumber(largestLot)} units.`,
        });
    },
};
