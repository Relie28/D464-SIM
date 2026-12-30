/**
 * Fresh-number questions for code word 31: throughput and bottleneck.
 * The keys 3, 4 and 5 are the difficulty levels. Each function returns a new question every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber } from '../../helpers/format.js';
import { randomStep } from '../../helpers/random.js';

export const throughputAndBottleneck = {
    3: () => {
        const stepRates = [
            randomStep(100, 300, 10),
            randomStep(50, 95, 5),
            randomStep(20, 45, 5),
            randomStep(110, 200, 10),
        ].sort(() => Math.random() - 0.5);
        const slowestRate = Math.min(...stepRates);
        return makeNumberQuestion({
            question: `Work passes through four steps in a row that can handle ${stepRates.join(', ')} units an hour. How many units an hour come out of the end?`,
            answer: slowestRate,
            mistakes: [
                {
                    value: stepRates.reduce((value, y) => value + y) / 4,
                    why: 'That’s the average. Steps in a row move at the slowest one.',
                },
                {
                    value: Math.max(...stepRates),
                    why: 'That’s the fastest step.',
                },
                {
                    value: stepRates.reduce((value, y) => value + y),
                    why: 'You can’t add steps that come one after another.',
                },
                {
                    value: stepRates[3] === slowestRate ? stepRates[0] : stepRates[3],
                    why: 'That’s the last step, but the slowest one sets the pace.',
                },
            ],
            format: (value) => formatNumber(value),
            explanation: `Steps in a row move at the slowest one: ${slowestRate}.`,
        });
    },

    4: () => {
        const firstRate = randomStep(30, 50, 5);
        const middleRate = randomStep(20, 28, 2);
        const lastRate = randomStep(55, 80, 5);
        const newOutput = Math.min(firstRate, 2 * middleRate, lastRate);
        return makeNumberQuestion({
            question: `Three steps in a row run at ${firstRate}, ${middleRate} and ${lastRate} units an hour. A second identical machine is added at the middle step. What is the new output of the line?`,
            answer: newOutput,
            mistakes: [
                {
                    value: middleRate,
                    why: 'That’s the old bottleneck. It just got faster.',
                },
                {
                    value: 2 * middleRate === newOutput ? firstRate : 2 * middleRate,
                    why: 'Another step is slower than this now.',
                },
                {
                    value: lastRate,
                    why: 'That’s the third step, not the slowest.',
                },
                {
                    value: firstRate + middleRate,
                    why: 'You can’t add steps in a row.',
                },
            ],
            format: (value) => formatNumber(value) + ' per hour',
            explanation: `The middle step doubles to ${2 * middleRate}. Now the slowest of ${firstRate}, ${2 * middleRate} and ${lastRate} is ${newOutput}.`,
        });
    },

    5: () => {
        const firstMinutes = randomStep(3, 5);
        const lastMinutes = randomStep(6, 10);
        const slowestMinutes = randomStep(11, 15);
        return makeNumberQuestion({
            question: `Three steps in a row take ${firstMinutes}, ${slowestMinutes} and ${lastMinutes} minutes per unit. How many units can the line finish in an 8-hour shift once it's running?`,
            answer: 480 / slowestMinutes,
            mistakes: [
                {
                    value: 480 / (firstMinutes + slowestMinutes + lastMinutes),
                    why: 'Adds all the times together, as if one unit had to finish before the next starts.',
                },
                {
                    value: 480 / firstMinutes,
                    why: 'Uses the fastest step.',
                },
                {
                    value: 480 / lastMinutes,
                    why: 'Uses the wrong step. Find the longest time.',
                },
            ],
            format: (value) => 'about ' + formatNumber(value),
            explanation: `The slowest step takes ${slowestMinutes} minutes, so one unit comes out every ${slowestMinutes} minutes. 480 ÷ ${slowestMinutes} ≈ ${formatNumber(480 / slowestMinutes)}.`,
        });
    },
};
