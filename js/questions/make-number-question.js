/**
 * Turns a calculation into a multiple-choice question.
 *
 * mistakes is a list of { value, why }: the number someone gets by making a common mistake,
 * and what that mistake was. Mistakes that look the same as another option are skipped, and
 * nearby numbers fill any gaps, so there are always four different options.
 */
const OPTION_COUNT = 4;
const MOST_TRIES = 60;
const NOT_FROM_THE_STEPS = 'That number doesn’t come from the steps. Work them one at a time.';

export function makeNumberQuestion({ question, answer, mistakes, format, explanation }) {
    const correct = format(answer);
    const wrong = [];

    const addOption = (value, why) => {
        const text = format(value);
        const isTaken = text === correct || wrong.some((option) => option.text === text);
        if (!isTaken) wrong.push({ text, why });
    };
    const isFull = () => wrong.length >= OPTION_COUNT - 1;

    for (const mistake of mistakes) {
        if (isFull()) break;
        if (Number.isFinite(mistake.value) && mistake.value > 0) {
            addOption(mistake.value, mistake.why || NOT_FROM_THE_STEPS);
        }
    }
    for (let attempt = 1; !isFull() && attempt <= MOST_TRIES; attempt++) {
        const value = getNearbyNumber(answer, attempt);
        if (value > 0) addOption(value, NOT_FROM_THE_STEPS);
    }
    return { question, correct, wrong, explanation };
}

/** Steps away from the answer, above it on odd attempts and below it on even ones. */
function getNearbyNumber(answer, attempt) {
    const step = answer / 8 || 1;
    const isOdd = attempt % 2 === 1;
    return isOdd ? answer + ((step * (attempt + 1)) / 2) * 1.6 : answer - ((step * attempt) / 2) * 1.2;
}
