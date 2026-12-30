/**
 * Fresh-number questions for code word 23: moving average.
 * The keys 3, 4 and 5 are the difficulty levels. Each function returns a new question every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber } from '../../helpers/format.js';
import { randomStep } from '../../helpers/random.js';

export const movingAverage = {
    3: () => {
        const average = randomStep(80, 300, 10);
        const month1 = average - randomStep(1, 4) * 10;
        const month2 = average + randomStep(1, 3) * 10;
        const month3 = 3 * average - month1 - month2;
        return makeNumberQuestion({
            question: `Units sold in the last three months were ${month1}, ${month2} and ${month3}. Give each month equal say. What is next month's number?`,
            answer: average,
            mistakes: [
                {
                    value: month1 + month2 + month3,
                    why: 'That’s the sum. You still have to divide by 3.',
                },
                {
                    value: month3,
                    why: 'That’s just the last month.',
                },
                {
                    value: (month1 + month3) / 2,
                    why: 'That skips the middle month.',
                },
                {
                    value: month2,
                    why: 'That’s one month, not the average.',
                },
            ],
            format: (value) => formatNumber(value),
            explanation: `(${month1} + ${month2} + ${month3}) ÷ 3 = ${average}.`,
        });
    },

    4: () => {
        const average = randomStep(100, 300, 10);
        const month2 = average - 20;
        const month3 = average + 10;
        const month4 = average + 10;
        const month1 = average + randomStep(6, 12) * 10;
        return makeNumberQuestion({
            question: `Sales for the last four months, oldest first, were ${month1}, ${month2}, ${month3} and ${month4}. What does a three-month average predict?`,
            answer: average,
            mistakes: [
                {
                    value: (month1 + month2 + month3) / 3,
                    why: 'Uses the oldest three months. Use the newest three.',
                },
                {
                    value: (month1 + month2 + month3 + month4) / 4,
                    why: 'Averages all four months. A three-month average uses three.',
                },
                {
                    value: month4,
                    why: 'That’s just the last month.',
                },
                {
                    value: month2,
                    why: 'That’s one month, not the average.',
                },
            ],
            format: (value) => formatNumber(value),
            explanation: `Use only the newest three: (${month2} + ${month3} + ${month4}) ÷ 3 = ${average}. The oldest month is bait.`,
        });
    },

    5: () => {
        const forecast = randomStep(100, 240, 10);
        const month1 = forecast - 10;
        const month2 = forecast;
        const month3 = forecast + 10;
        const actualSales = forecast + randomStep(2, 6) * 10;
        return makeNumberQuestion({
            question: `Sales were ${month1}, ${month2} and ${month3}. A three-month average was used for month four, and actual sales came in at ${actualSales}. How far off was the forecast?`,
            answer: actualSales - forecast,
            mistakes: [
                {
                    value: actualSales - month3,
                    why: 'Compares with last month, not with the forecast.',
                },
                {
                    value: actualSales - month1,
                    why: 'Compares with the first month, not with the forecast.',
                },
                {
                    value: forecast,
                    why: 'That’s the forecast, not the error.',
                },
                {
                    value: actualSales,
                    why: 'That’s actual sales, not the error.',
                },
            ],
            format: (value) => formatNumber(value) + ' units',
            explanation: `Forecast = (${month1} + ${month2} + ${month3}) ÷ 3 = ${forecast}. Error = actual − forecast = ${actualSales} − ${forecast} = ${actualSales - forecast}.`,
        });
    },
};
