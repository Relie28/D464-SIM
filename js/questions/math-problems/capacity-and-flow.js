/**
 * Practice problems for the Capacity and flow skills in data/math-skills/capacity-and-flow.json.
 * Each key is a skill id. Each function returns a new problem every time it runs.
 */
import { numberQuestions } from '../number-questions/index.js';
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber, formatPercentOneDecimal } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const capacityAndFlowProblems = {
    /* Capacity required */
    cap: [numberQuestions[27][3], numberQuestions[27][4], numberQuestions[27][5]],

    /* Makespan */
    mk: [numberQuestions[28][3], numberQuestions[28][4], numberQuestions[28][5]],

    /* Utilization */
    ut: [numberQuestions[30][3], numberQuestions[30][4], numberQuestions[30][5]],

    /* Throughput and bottleneck */
    bn: [numberQuestions[31][3], numberQuestions[31][4], numberQuestions[31][5]],

    /* Takt time */
    tk: [
        () => {
            const roughTakt = pickOne([1, 1.5, 2, 2.5, 3, 4]);
            const breakMinutes = pickOne([30, 40, 60]);
            const availableMinutes = 480 - breakMinutes;
            const unitsDemanded = Math.round(availableMinutes / roughTakt);
            const takt = availableMinutes / unitsDemanded;
            return makeNumberQuestion({
                question: `A shift is 480 minutes with ${breakMinutes} minutes of breaks. Customers want ${unitsDemanded} units. How often must one be finished?`,
                answer: takt,
                mistakes: [
                    {
                        value: 480 / unitsDemanded,
                        why: 'Forgets to take out the breaks.',
                    },
                    {
                        value: unitsDemanded / availableMinutes,
                        why: 'Upside down. Time goes on top.',
                    },
                    {
                        value: takt * 2,
                        why: 'Twice too slow. Recheck the division.',
                    },
                ],
                format: (value) => 'every ' + formatNumber(value, 2) + ' min',
                explanation: [
                    `Working time: 480 − ${breakMinutes} = ${availableMinutes} minutes`,
                    `${availableMinutes} ÷ ${unitsDemanded} = ${formatNumber(takt, 2)} minutes per unit`,
                ],
            });
        },
        () => {
            const takt = pickOne([2, 3, 4]);
            const unitsDemanded = 480 / takt;
            const stationMinutes = pickOne([takt - 0.5, takt + 0.5]);
            const keepsUp = stationMinutes < takt;
            return {
                question: `Customers want ${unitsDemanded} units in a 480-minute shift. One station takes ${stationMinutes} minutes per unit. Can it keep up?`,
                correct: keepsUp
                    ? `Yes, ${stationMinutes} is under the ${takt}-minute takt`
                    : `No, ${stationMinutes} is over the ${takt}-minute takt`,
                wrong: [
                    {
                        text: keepsUp
                            ? `No, ${stationMinutes} is over the takt`
                            : `Yes, ${stationMinutes} is close enough`,
                        why: 'Compare the station’s time with 480 ÷ demand.',
                    },
                    {
                        text: 'It depends on the price',
                        why: 'Price doesn’t change the pace needed.',
                    },
                    {
                        text: 'Only if demand rises',
                        why: 'Higher demand makes it harder, not easier.',
                    },
                ],
                explanation: [
                    `Takt: 480 ÷ ${unitsDemanded} = ${takt} minutes`,
                    `The station needs ${stationMinutes} minutes`,
                    keepsUp ? 'Shorter than takt, so it keeps up.' : 'Longer than takt, so it falls behind.',
                ],
            };
        },
    ],

    /* Little’s Law */
    ll: [
        () => {
            const arrivalsPerHour = randomStep(12, 60, 6);
            const minutesInside = pickOne([10, 20, 30, 40]);
            const averageInside = (arrivalsPerHour * minutesInside) / 60;
            return makeNumberQuestion({
                question: `${arrivalsPerHour} patients arrive each hour and stay ${minutesInside} minutes. On average, how many are inside?`,
                answer: averageInside,
                mistakes: [
                    {
                        value: arrivalsPerHour * minutesInside,
                        why: 'Mixes hours and minutes. Change minutes to hours first.',
                    },
                    {
                        value: (arrivalsPerHour / minutesInside) * 60,
                        why: 'Divides when it should multiply.',
                    },
                    {
                        value: arrivalsPerHour,
                        why: 'That’s the arrival rate.',
                    },
                ],
                format: (value) => formatNumber(value, 1),
                explanation: [
                    `${minutesInside} minutes is ${minutesInside} ÷ 60 of an hour`,
                    `${arrivalsPerHour} × ${minutesInside} ÷ 60 = ${formatNumber(averageInside, 1)}`,
                ],
            });
        },
        () => {
            const ordersPerDay = randomStep(5, 20, 5);
            const daysInShop = randomStep(2, 6);
            const ordersInProgress = ordersPerDay * daysInShop;
            return makeNumberQuestion({
                question: `A shop finishes ${ordersPerDay} orders a day and has ${ordersInProgress} in progress. How long does an order spend in the shop?`,
                answer: daysInShop,
                mistakes: [
                    {
                        value: ordersInProgress * ordersPerDay,
                        why: 'Multiplies. To find time, divide.',
                    },
                    {
                        value: ordersPerDay / ordersInProgress,
                        why: 'Upside down. WIP goes on top.',
                    },
                    {
                        value: ordersInProgress - ordersPerDay,
                        why: 'Subtracting has no meaning here.',
                    },
                ],
                format: (value) => formatNumber(value, 1) + ' days',
                explanation: [
                    'Flow time = WIP ÷ throughput',
                    `${ordersInProgress} ÷ ${ordersPerDay} = ${daysInShop} days`,
                ],
            });
        },
    ],

    /* Productivity */
    pr: [
        () => {
            const workers = randomStep(3, 9);
            const hours = 8;
            const outputPerHour = randomStep(6, 25);
            const orders = workers * hours * outputPerHour;
            return makeNumberQuestion({
                question: `${workers} people work ${hours} hours and pack ${formatNumber(orders)} orders. What is the output per labor hour?`,
                answer: outputPerHour,
                mistakes: [
                    {
                        value: orders / hours,
                        why: 'Divides by hours only. Count every worker.',
                    },
                    {
                        value: orders / workers,
                        why: 'Divides by people only. Count the hours too.',
                    },
                    {
                        value: outputPerHour * 2,
                        why: 'Recheck the labor hours.',
                    },
                ],
                format: (value) => formatNumber(value),
                explanation: [
                    `Labor hours: ${workers} × ${hours} = ${workers * hours}`,
                    `${formatNumber(orders)} ÷ ${workers * hours} = ${outputPerHour}`,
                ],
            });
        },
    ],

    /* Learning curve */
    lcv: [
        () => {
            const firstUnitHours = pickOne([50, 100, 200]);
            const learningRate = pickOne([0.8, 0.9]);
            const doublings = pickOne([2, 3]);
            const unitNumber = 2 ** doublings;
            const unitHours = firstUnitHours * learningRate ** doublings;
            return makeNumberQuestion({
                question: `The first unit takes ${firstUnitHours} hours on ${learningRate === 0.8 ? 'an' : 'a'} ${learningRate * 100}% learning curve. How long does unit ${unitNumber} take?`,
                answer: unitHours,
                mistakes: [
                    {
                        value: firstUnitHours * learningRate,
                        why: 'That’s unit 2. Keep going for each doubling.',
                    },
                    {
                        value: firstUnitHours * learningRate ** (unitNumber - 1),
                        why: 'Multiplies once for every unit. Do it once per doubling.',
                    },
                    {
                        value: (firstUnitHours * learningRate) / doublings,
                        why: 'Divides instead of multiplying again.',
                    },
                    {
                        value: firstUnitHours * (1 - learningRate) * 2,
                        why: 'Uses the reduction, not the time that’s left.',
                    },
                ],
                format: (value) => formatNumber(value, 1) + ' h',
                explanation: [
                    ...Array.from(
                        {
                            length: doublings,
                        },
                        (_, index) =>
                            `Unit ${2 ** (index + 1)}: ${formatNumber(firstUnitHours * learningRate ** index, 1)} × ${learningRate} = ${formatNumber(firstUnitHours * learningRate ** (index + 1), 1)}`,
                    ),
                ],
            });
        },
    ],

    /* Overall equipment effectiveness (OEE) */
    oee: [
        () => {
            const availability = pickOne([0.8, 0.85, 0.9]);
            const performance = pickOne([0.9, 0.95]);
            const quality = pickOne([0.95, 0.98]);
            const effectiveness = availability * performance * quality;
            return makeNumberQuestion({
                question: `A machine is available ${availability * 100}% of the time, runs at ${performance * 100}% of its speed, and ${quality * 100}% of its parts are good. What is its overall effectiveness?`,
                answer: effectiveness,
                mistakes: [
                    {
                        value: (availability + performance + quality) / 3,
                        why: 'That’s the average. Multiply them.',
                    },
                    {
                        value: availability * performance,
                        why: 'Leaves out quality.',
                    },
                    {
                        value: Math.min(availability, performance, quality),
                        why: 'That’s only the lowest one.',
                    },
                ],
                format: formatPercentOneDecimal,
                explanation: [
                    `${availability} × ${performance} = ${formatNumber(availability * performance, 3)}`,
                    `${formatNumber(availability * performance, 3)} × ${quality} = ${formatNumber(effectiveness, 3)}, or ${formatPercentOneDecimal(effectiveness)}`,
                ],
            });
        },
    ],
};
