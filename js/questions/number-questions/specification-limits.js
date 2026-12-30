/**
 * Fresh-number questions for code word 68: specification limits.
 * The keys 3, 4 and 5 are the difficulty levels. Each function returns a new question every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const specificationLimits = {
    3: () => {
        const target = randomStep(20, 90, 5);
        const tolerance = randomStep(1, 4);
        const allowsBothWays = pickOne([0, 1]);
        return allowsBothWays
            ? {
                  question: `A drawing says ${target} ± ${tolerance} mm. Which sizes pass?`,
                  correct: `${target - tolerance} to ${target + tolerance} mm`,
                  wrong: [
                      {
                          text: `${target} to ${target + tolerance} mm`,
                          why: 'That’s only one direction, or both when just one is shown. Read the sign.',
                      },
                      {
                          text: `${target - tolerance} to ${target} mm`,
                          why: 'That runs down only, or in the wrong direction.',
                      },
                      {
                          text: `${target - 2 * tolerance} to ${target + 2 * tolerance} mm`,
                          why: 'That goes past the allowed limit.',
                      },
                  ],
                  explanation: `± runs both ways: ${target} − ${tolerance} up to ${target} + ${tolerance}.`,
              }
            : {
                  question: `A drawing says ${target} + ${tolerance} mm, with no minus shown. Which sizes pass?`,
                  correct: `${target} to ${target + tolerance} mm`,
                  wrong: [
                      {
                          text: `${target - tolerance} to ${target + tolerance} mm`,
                          why: 'That’s only one direction, or both when just one is shown. Read the sign.',
                      },
                      {
                          text: `${target - tolerance} to ${target} mm`,
                          why: 'That runs down only, or in the wrong direction.',
                      },
                      {
                          text: `More than ${target + tolerance} mm`,
                          why: 'That goes past the allowed limit.',
                      },
                  ],
                  explanation: `Plus only runs upward: ${target} to ${target + tolerance}. This is how WGU keyed it.`,
              };
    },

    4: () => {
        const target = randomStep(40, 90, 5);
        const tolerance = randomStep(2, 4);
        const passingSize = target + tolerance - 0.5;
        return {
            question: `The limit is ${target} ± ${tolerance} mm. Four rods measure as shown. Which one passes?`,
            correct: `${passingSize} mm`,
            wrong: [
                {
                    text: `${target + tolerance + 0.5} mm`,
                    why: 'Just above the upper limit.',
                },
                {
                    text: `${target - tolerance - 0.5} mm`,
                    why: 'Just below the lower limit.',
                },
                {
                    text: `${target + 2 * tolerance} mm`,
                    why: 'Well above the upper limit.',
                },
            ],
            explanation: `Allowed: ${target - tolerance} to ${target + tolerance}. Only ${passingSize} is inside.`,
        };
    },

    5: () => {
        const target = randomStep(40, 80, 10);
        const tolerance = pickOne([3, 6]);
        const standardDeviation = pickOne([0.5, 1, 2]);
        const capability = (2 * tolerance) / (6 * standardDeviation);
        return makeNumberQuestion({
            question: `The design allows ${target} ± ${tolerance} mm. The process has a standard deviation of ${standardDeviation} mm. Dividing the allowed width by six standard deviations gives what, and is the process capable?`,
            answer: capability,
            mistakes: [
                {
                    value: tolerance / (6 * standardDeviation),
                    why: 'Uses half the width. Take upper limit minus lower limit.',
                },
                {
                    value: (2 * tolerance) / (3 * standardDeviation),
                    why: 'Divides by 3 standard deviations. Use 6.',
                },
                {
                    value: capability + 0.75,
                    why: 'Check the width and the six standard deviations.',
                },
            ],
            format: (value) => formatNumber(value, 2) + (value >= 1 ? ' (capable)' : ' (not capable)'),
            explanation: `Width = ${2 * tolerance}. 6 × ${standardDeviation} = ${6 * standardDeviation}. ${2 * tolerance} ÷ ${6 * standardDeviation} = ${formatNumber(capability, 2)}. At least 1.0 is capable.`,
        });
    },
};
