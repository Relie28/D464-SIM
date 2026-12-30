/**
 * Fresh-number questions for code word 30: utilization.
 * The keys 3, 4 and 5 are the difficulty levels. Each function returns a new question every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber, formatPercent } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const utilization = {
    3: () => {
        const clerks = randomStep(2, 4);
        const callsPerClerk = randomStep(20, 60, 10);
        const utilization = pickOne([0.5, 0.6, 0.75, 0.8, 0.9]);
        const callsPerHour = clerks * callsPerClerk * utilization;
        return makeNumberQuestion({
            question: `${['', '', 'Two', 'Three', 'Four'][clerks]} clerks each handle ${callsPerClerk} calls an hour. About ${formatNumber(callsPerHour, 1)} calls come in each hour. How busy is the team?`,
            answer: utilization,
            mistakes: [
                {
                    value: callsPerHour / callsPerClerk,
                    why: 'Counts only one worker. Multiply the rate by the number of workers.',
                },
                {
                    value: 1 - utilization,
                    why: 'That’s the idle share, not the busy share.',
                },
                {
                    value: utilization / clerks,
                    why: 'Divides by the number of workers again.',
                },
                {
                    value: 1 / utilization,
                    why: 'That’s upside down. It’s demand ÷ capacity.',
                },
            ],
            format: formatPercent,
            explanation: `Team limit: ${clerks} × ${callsPerClerk} = ${clerks * callsPerClerk}. ${formatNumber(callsPerHour, 1)} ÷ ${clerks * callsPerClerk} = ${formatPercent(utilization)}. Count every clerk.`,
        });
    },

    4: () => {
        const stations = randomStep(3, 5);
        const peoplePerStation = randomStep(10, 30, 5);
        const utilization = pickOne([0.6, 0.7, 0.8]);
        const arrivals = stations * peoplePerStation * utilization;
        const newUtilization = arrivals / ((stations - 1) * peoplePerStation);
        return makeNumberQuestion({
            question: `${stations} stations each serve ${peoplePerStation} people an hour, and ${formatNumber(arrivals, 1)} people arrive each hour. One station closes. How busy are the rest?`,
            answer: newUtilization,
            mistakes: [
                {
                    value: utilization,
                    why: 'That’s before the station closed.',
                },
                {
                    value: arrivals / peoplePerStation,
                    why: 'Counts only one station.',
                },
                {
                    value: arrivals / ((stations + 1) * peoplePerStation),
                    why: 'Adds a station instead of removing one.',
                },
                {
                    value: utilization + 0.05,
                    why: 'Recount the capacity that’s left.',
                },
            ],
            format: formatPercent,
            explanation: `${stations - 1} left: ${stations - 1} × ${peoplePerStation} = ${(stations - 1) * peoplePerStation} an hour. ${formatNumber(arrivals, 1)} ÷ ${(stations - 1) * peoplePerStation} = ${formatPercent(newUtilization)}.`,
        });
    },

    5: () => {
        const ordersPerPacker = pickOne([20, 25, 40, 50]);
        const highestUtilization = pickOne([0.8, 0.9]);
        const roughPackers = randomStep(3, 6);
        const orders = Math.round(ordersPerPacker * highestUtilization * roughPackers) - randomStep(1, 3);
        const packersNeeded = Math.ceil(orders / (ordersPerPacker * highestUtilization) - 1e-9);
        return makeNumberQuestion({
            question: `${orders} orders arrive each hour. One packer handles ${ordersPerPacker} an hour, and nobody should be busier than ${formatPercent(highestUtilization)}. What is the fewest packers needed?`,
            answer: packersNeeded,
            mistakes: [
                {
                    value: packersNeeded - 1,
                    why: 'Too few. Someone would be over the limit.',
                },
                {
                    value: packersNeeded + 1,
                    why: 'One more than you need.',
                },
                {
                    value: packersNeeded + 2,
                    why: 'More than you need.',
                },
            ],
            format: (value) => formatNumber(value),
            explanation: `Usable rate per packer: ${ordersPerPacker} × ${highestUtilization} = ${formatNumber(ordersPerPacker * highestUtilization, 1)}. ${orders} ÷ ${formatNumber(ordersPerPacker * highestUtilization, 1)} = ${formatNumber(orders / (ordersPerPacker * highestUtilization), 2)}, so round up to ${packersNeeded}.`,
        });
    },
};
