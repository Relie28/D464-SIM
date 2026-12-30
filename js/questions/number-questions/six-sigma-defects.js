/**
 * Fresh-number questions for code word 67: six sigma defects.
 * The keys 3, 4 and 5 are the difficulty levels. Each function returns a new question every time it runs.
 */
import { makeNumberQuestion } from '../make-number-question.js';
import { formatNumber } from '../../helpers/format.js';
import { randomStep, pickOne } from '../../helpers/random.js';

export const sixSigmaDefects = {
    3: () => {
        const millionUnits = randomStep(5, 40, 5);
        const defects = millionUnits * 3.4;
        return makeNumberQuestion({
            question: `A maker with a Six Sigma rating counted ${formatNumber(defects, 1)} defects this year. About how many units did it make?`,
            answer: millionUnits,
            mistakes: [
                {
                    value: millionUnits * 3.4,
                    why: 'Forgets to divide by 3.4.',
                },
                {
                    value: millionUnits * 2,
                    why: 'Divides by the wrong number. Use 3.4.',
                },
                {
                    value: millionUnits / 2,
                    why: 'Divides by the wrong number. Use 3.4.',
                },
            ],
            format: (value) => formatNumber(value, 1) + ' million',
            explanation: `${formatNumber(defects, 1)} ÷ 3.4 = ${millionUnits} million.`,
        });
    },

    4: () => {
        const millionUnits = randomStep(5, 40, 5);
        const defects = millionUnits * 3.4;
        return makeNumberQuestion({
            question: `A plant will make ${millionUnits} million units, with one chance for error in each. What is the most defects it can have and still claim world-class "3.4" quality?`,
            answer: defects,
            mistakes: [
                {
                    value: millionUnits * 34,
                    why: 'Ten times too many. It’s 3.4 per million, not 34.',
                },
                {
                    value: millionUnits,
                    why: 'That’s the number of millions. Multiply by 3.4.',
                },
                {
                    value: defects / 2,
                    why: 'Half of what’s allowed.',
                },
            ],
            format: (value) => formatNumber(value, 1),
            explanation: `${millionUnits} × 3.4 = ${formatNumber(defects, 1)}.`,
        });
    },

    5: () => {
        const forms = pickOne([1000, 2000, 5000]);
        const boxesPerForm = pickOne([4, 5, 10]);
        const targetRate = pickOne([200, 400, 1000]);
        const exactMistakes = (forms * boxesPerForm * targetRate) / 1e6;
        const mistakes = exactMistakes < 1 ? 1 : Math.round(exactMistakes);
        const defectsPerMillion = (mistakes / (forms * boxesPerForm)) * 1e6;
        return makeNumberQuestion({
            question: `${formatNumber(forms)} forms each have ${boxesPerForm} boxes that could be filled in wrong. ${mistakes} mistake${mistakes > 1 ? 's were' : ' was'} found. How many mistakes is that per million chances?`,
            answer: defectsPerMillion,
            mistakes: [
                {
                    value: (mistakes / forms) * 1e6,
                    why: 'Divides by forms only. Count every box that could be wrong.',
                },
                {
                    value: defectsPerMillion / 10,
                    why: 'A zero is missing.',
                },
                {
                    value: defectsPerMillion * boxesPerForm * boxesPerForm,
                    why: 'Multiplies by the boxes instead of dividing.',
                },
            ],
            format: (value) => formatNumber(value),
            explanation: `Chances: ${formatNumber(forms)} × ${boxesPerForm} = ${formatNumber(forms * boxesPerForm)}. ${mistakes} ÷ ${formatNumber(forms * boxesPerForm)} × 1,000,000 = ${formatNumber(defectsPerMillion)}.`,
        });
    },
};
