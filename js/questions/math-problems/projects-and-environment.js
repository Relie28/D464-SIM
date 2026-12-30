/**
 * Practice problems for the Projects and environment skills in data/math-skills/projects-and-environment.json.
 * Each key is a skill id. Each function returns a new problem every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber, formatPercent } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const projectsAndEnvironmentProblems = {
    /* PERT time estimate */
    pt: [
        () => {
            const mostLikely = randomStep(4, 12);
            const optimistic = mostLikely - randomStep(1, 3);
            const targetEstimate = randomStep(mostLikely - 1, mostLikely + 4);
            const roughPessimistic =
                6 * targetEstimate - 4 * mostLikely - optimistic > mostLikely
                    ? 6 * targetEstimate - 4 * mostLikely - optimistic
                    : 0;
            const pessimistic =
                roughPessimistic ||
                (() => {
                    let candidate = mostLikely + 1;
                    while ((optimistic + 4 * mostLikely + candidate) % 6) candidate++;
                    return candidate;
                })();
            const estimate = (optimistic + 4 * mostLikely + pessimistic) / 6;
            return makeNumberQuestion({
                question: `A task takes ${optimistic} days at best, ${mostLikely} most likely and ${pessimistic} at worst. What estimate should go in the schedule?`,
                answer: estimate,
                mistakes: [
                    {
                        value: (optimistic + mostLikely + pessimistic) / 3,
                        why: 'Plain average. The likely time counts four times.',
                    },
                    {
                        value: mostLikely,
                        why: 'Ignores the best and worst cases.',
                    },
                    {
                        value: (optimistic + pessimistic) / 2,
                        why: 'Leaves out the most likely time.',
                    },
                    {
                        value: (optimistic + 4 * mostLikely + pessimistic) / 3,
                        why: 'Divides by 3. Divide by 6.',
                    },
                ],
                format: (value) => formatNumber(value, 1) + ' days',
                explanation: [
                    `4 × ${mostLikely} = ${4 * mostLikely}`,
                    `${optimistic} + ${4 * mostLikely} + ${pessimistic} = ${optimistic + 4 * mostLikely + pessimistic}`,
                    `÷ 6 = ${formatNumber(estimate, 1)}`,
                ],
            });
        },
    ],

    /* Slack and the critical path */
    sl: [
        () => {
            const earliestStart = randomStep(3, 20);
            const slack = randomStep(1, 9);
            return makeNumberQuestion({
                question: `A task can start as early as day ${earliestStart} and as late as day ${earliestStart + slack} without delaying the project. How much slack does it have?`,
                answer: slack,
                mistakes: [
                    {
                        value: 2 * earliestStart + slack,
                        why: 'Adds the days. Subtract them.',
                    },
                    {
                        value: earliestStart,
                        why: 'That’s the earliest start.',
                    },
                    {
                        value: earliestStart + slack,
                        why: 'That’s the latest start.',
                    },
                ],
                format: (value) => formatNumber(value) + (value === 1 ? ' day' : ' days'),
                explanation: [
                    `${earliestStart + slack} − ${earliestStart} = ${slack}`,
                    'It isn’t zero, so the task isn’t critical.',
                ],
            });
        },
        () => {
            const route1Task1 = randomStep(3, 8);
            const route1Task2 = randomStep(3, 8);
            const route1Task3 = randomStep(3, 8);
            let route2Task1 = randomStep(3, 8);
            const route2Task2 = randomStep(3, 8);
            while (route1Task1 + route1Task2 + route1Task3 === route2Task1 + route2Task2) route2Task1++;
            const shortestTime = Math.max(route1Task1 + route1Task2 + route1Task3, route2Task1 + route2Task2);
            return makeNumberQuestion({
                question: `A project has two routes. Route 1 takes ${route1Task1}, ${route1Task2} and ${route1Task3} days. Route 2 takes ${route2Task1} and ${route2Task2} days. What is the shortest time the project can take?`,
                answer: shortestTime,
                mistakes: [
                    {
                        value: Math.min(route1Task1 + route1Task2 + route1Task3, route2Task1 + route2Task2),
                        why: 'That’s the shorter route. The longer one isn’t finished yet.',
                    },
                    {
                        value: route1Task1 + route1Task2 + route1Task3 + route2Task1 + route2Task2,
                        why: 'The two routes run at the same time, so don’t add them.',
                    },
                    {
                        value: Math.max(route1Task1, route1Task2, route1Task3, route2Task1, route2Task2),
                        why: 'That’s just one task.',
                    },
                ],
                format: (value) => formatNumber(value) + ' days',
                explanation: [
                    `Route 1: ${route1Task1} + ${route1Task2} + ${route1Task3} = ${route1Task1 + route1Task2 + route1Task3}`,
                    `Route 2: ${route2Task1} + ${route2Task2} = ${route2Task1 + route2Task2}`,
                    `The longer route is critical: ${shortestTime} days`,
                ],
            });
        },
    ],

    /* Emissions share by scope */
    sh: [
        () => {
            const totalTons = pickOne([1000, 2000, 5000]);
            const scope1Share = pickOne([0.05, 0.1, 0.15]);
            const scope2Share = pickOne([0.1, 0.2, 0.25]);
            const scope3Share = 1 - scope1Share - scope2Share;
            return makeNumberQuestion({
                question: `A firm burns fuel worth ${formatNumber(totalTons * scope1Share)} tons, buys power worth ${formatNumber(totalTons * scope2Share)} tons, and its suppliers emit ${formatNumber(totalTons * scope3Share)} tons. What share is scope 3?`,
                answer: scope3Share,
                mistakes: [
                    {
                        value: scope1Share,
                        why: 'That’s scope 1.',
                    },
                    {
                        value: scope2Share,
                        why: 'That’s scope 2.',
                    },
                    {
                        value: scope1Share + scope2Share,
                        why: 'That’s everything except scope 3.',
                    },
                ],
                format: formatPercent,
                explanation: [
                    `Total: ${formatNumber(totalTons)} tons`,
                    `Suppliers are scope 3: ${formatNumber(totalTons * scope3Share)} ÷ ${formatNumber(totalTons)} = ${formatPercent(scope3Share)}`,
                ],
            });
        },
    ],
};
