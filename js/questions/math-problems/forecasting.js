/**
 * Practice problems for the Forecasting skills in data/math-skills/forecasting.json.
 * Each key is a skill id. Each function returns a new problem every time it runs.
 */
import { numberQuestions } from '../number-questions/index.js';
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const forecastingProblems = {
    /* Simple moving average */
    sma: [numberQuestions[23][3], numberQuestions[23][4], numberQuestions[23][5]],

    /* Weighted moving average */
    wma: [
        () => {
            const newestMonth = randomStep(80, 200, 10);
            const middleMonth = newestMonth - randomStep(1, 3) * 10;
            const oldestMonth = middleMonth - randomStep(1, 3) * 10;
            const forecast = 0.5 * newestMonth + 0.3 * middleMonth + 0.2 * oldestMonth;
            return makeNumberQuestion({
                question: `The last three months sold ${oldestMonth}, ${middleMonth} and ${newestMonth}, oldest first. Weights are 0.5 for the newest, then 0.3 and 0.2. What is the forecast?`,
                answer: forecast,
                mistakes: [
                    {
                        value: (newestMonth + middleMonth + oldestMonth) / 3,
                        why: 'That’s a simple average with no weights.',
                    },
                    {
                        value: 0.2 * newestMonth + 0.3 * middleMonth + 0.5 * oldestMonth,
                        why: 'Puts the biggest weight on the oldest month.',
                    },
                    {
                        value: newestMonth,
                        why: 'That’s just the newest month.',
                    },
                ],
                format: (value) => formatNumber(value, 1),
                explanation: [
                    `0.5 × ${newestMonth} = ${formatNumber(0.5 * newestMonth, 1)}`,
                    `0.3 × ${middleMonth} = ${formatNumber(0.3 * middleMonth, 1)}`,
                    `0.2 × ${oldestMonth} = ${formatNumber(0.2 * oldestMonth, 1)}`,
                    `Add them: ${formatNumber(forecast, 1)}`,
                ],
            });
        },
    ],

    /* Simple exponential smoothing */
    ses: [
        () => {
            const oldForecast = randomStep(100, 300, 10);
            const change = pickOne([-40, -30, 30, 40, 50]);
            const actualDemand = oldForecast + change;
            const alpha = pickOne([0.1, 0.2, 0.3]);
            const newForecast = alpha * actualDemand + (1 - alpha) * oldForecast;
            return makeNumberQuestion({
                question: `Last month’s forecast was ${oldForecast}. Actual demand was ${actualDemand}. The smoothing constant is ${alpha}. What is the next forecast?`,
                answer: newForecast,
                mistakes: [
                    {
                        value: alpha * oldForecast + (1 - alpha) * actualDemand,
                        why: 'Swaps the weights. Alpha goes with the actual.',
                    },
                    {
                        value: (actualDemand + oldForecast) / 2,
                        why: 'That’s a plain average, which is alpha = 0.5.',
                    },
                    {
                        value: actualDemand,
                        why: 'That jumps all the way to the actual, which is alpha = 1.',
                    },
                    {
                        value: oldForecast,
                        why: 'That doesn’t move at all, which is alpha = 0.',
                    },
                ],
                format: (value) => formatNumber(value, 1),
                explanation: [
                    `${alpha} × ${actualDemand} = ${formatNumber(alpha * actualDemand, 1)}`,
                    `${formatNumber(1 - alpha, 1)} × ${oldForecast} = ${formatNumber((1 - alpha) * oldForecast, 1)}`,
                    `Add them: ${formatNumber(newForecast, 1)}. It moved ${formatNumber(alpha * 100)}% of the way from ${oldForecast} to ${actualDemand}.`,
                ],
            });
        },
        () => {
            const lowAlpha = pickOne([0.1, 0.2]);
            const highAlpha = pickOne([0.7, 0.8, 0.9]);
            return {
                question: `One planner uses a smoothing constant of ${lowAlpha} and another uses ${highAlpha}. Demand suddenly jumps. What happens?`,
                correct: `The ${lowAlpha} forecast barely moves; the ${highAlpha} one jumps`,
                wrong: [
                    {
                        text: `The ${lowAlpha} forecast jumps; the ${highAlpha} one barely moves`,
                        why: 'Backward. A small alpha trusts the new number less.',
                    },
                    {
                        text: 'Both move by the same amount',
                        why: 'The constant is exactly what makes them differ.',
                    },
                    {
                        text: 'Neither one moves until next year',
                        why: 'Every new period moves the forecast at least a little.',
                    },
                ],
                explanation: [
                    `Alpha is how much you trust the newest number.`,
                    `${lowAlpha} means move ${lowAlpha * 100}% of the way; ${highAlpha} means move ${highAlpha * 100}% of the way.`,
                    'Low = slow and steady. High = fast and jumpy.',
                ],
            };
        },
    ],

    /* Mean absolute deviation (MAD) */
    mad: [
        () => {
            const averageError = randomStep(4, 12);
            const error1 = averageError - randomStep(1, 3);
            const error2 = averageError + randomStep(1, 2);
            const error3 = 3 * averageError - error1 - error2;
            const forecast = randomStep(80, 160, 10);
            const actualSales = [forecast - error1, forecast + error2, forecast - error3];
            return makeNumberQuestion({
                question: `The forecast was ${forecast} each week. Actual sales were ${actualSales.join(', ')}. What is the mean absolute deviation?`,
                answer: averageError,
                mistakes: [
                    {
                        value: error1 + error2 + error3,
                        why: 'That’s the sum. Divide by 3.',
                    },
                    {
                        value: Math.abs(-error1 + error2 - error3) / 3,
                        why: 'Leaves the minus signs in, so the errors cancel out.',
                    },
                    {
                        value: Math.max(error1, error2, error3),
                        why: 'That’s only the worst miss.',
                    },
                ],
                format: (value) => formatNumber(value, 1),
                explanation: [
                    `Errors: −${error1}, +${error2}, −${error3}`,
                    `Drop the signs and add: ${error1} + ${error2} + ${error3} = ${3 * averageError}`,
                    `${3 * averageError} ÷ 3 = ${averageError}`,
                ],
            });
        },
    ],

    /* Regression forecast */
    reg: [
        () => {
            const intercept = randomStep(20, 90, 10);
            const slope = randomStep(2, 9);
            const ads = randomStep(3, 12);
            return makeNumberQuestion({
                question: `A store finds that sales = ${intercept} + ${slope} × ads. How many sales should it expect with ${ads} ads?`,
                answer: intercept + slope * ads,
                mistakes: [
                    {
                        value: (intercept + slope) * ads,
                        why: 'Adds before multiplying. Multiply the slope by X first.',
                    },
                    {
                        value: slope * ads,
                        why: 'Leaves out the starting value.',
                    },
                    {
                        value: intercept + slope + ads,
                        why: 'Adds everything. The slope is multiplied.',
                    },
                ],
                format: (value) => formatNumber(value),
                explanation: [
                    `Slope × X: ${slope} × ${ads} = ${slope * ads}`,
                    `Add the intercept: ${intercept} + ${slope * ads} = ${intercept + slope * ads}`,
                ],
            });
        },
    ],
};
