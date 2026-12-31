/**
 * The results of one retake or fresh mock, with the drill for its misses.
 */
import { CONFIDENCE, PASSING_SCORE } from '../config.js';
import { competencies, preAssessmentByNumber } from '../data.js';
import { html, percentOf } from '../helpers/index.js';
import { goTo, registerActions } from '../navigation/index.js';
import { startTestDrill } from '../sessions/index.js';
import { findTest, state } from '../state/index.js';
import { drillCard, mockReviewRow, retakeReviewRow, scoreRow, statGrid } from '../components/index.js';

const RUSHED_ANSWER = 15 * 1000;
const RUSHED_MISSES_WORTH_A_WARNING = 3;

registerActions({
    openTest: ({ id }) => goTo('testResult', id),
    startTestDrill: ({ id }) => startTestDrill(findTest(id)),
});

export const testResultPage = {
    canShow: (id) => Boolean(findTest(id)?.answers),

    render: (id) => {
        const test = findTest(id);
        const percent = (test.correct / test.total) * 100;
        const hasPassed = percent >= PASSING_SCORE;
        const answers = Object.values(test.answers);
        return html`
            <h1 class="page-title">${hasPassed ? 'Passed' : 'Not yet'}</h1>
            ${statGrid([
                {
                    value: `${Math.floor(percent)}%`,
                    label: `${test.correct} of ${test.total}. Need ${getPassingCount(test.total)}.`,
                    color: hasPassed ? 'var(--good)' : 'var(--bad)',
                },
                {
                    value: `${Math.floor(test.secondsUsed / 60)}m`,
                    label: test.ranOutOfTime ? 'Clock ran out' : 'of 60 used',
                },
                { value: count(answers, isLuckyGuess), label: 'Lucky guesses' },
                { value: count(answers, isCertainButWrong), label: 'Certain but wrong' },
            ])}
            ${test.type === 'retake' ? comparisonWithLastTime(test) : newQuestionScore(answers)}
            ${rushWarning(count(answers, isRushedMiss))}
            <h2>By competency</h2>
            ${competencies.map((competency) => competencyScore(competency, test))}
            ${drillCard(test, html`<button class="button button-outline" data-go="home">Home</button>`)}
            ${flaggedRows(test)}
            <h2>Misses</h2>
            ${missedRows(test)}
        `;
    },
};

const count = (answers, matches) => answers.filter(matches).length;
const getPassingCount = (total) => Math.ceil((total * PASSING_SCORE) / 100);

const isLuckyGuess = ({ isCorrect, confidence }) => isCorrect && confidence === CONFIDENCE.GUESS;
const isCertainButWrong = ({ isCorrect, confidence }) => !isCorrect && confidence === CONFIDENCE.CERTAIN;
const isRushedMiss = ({ isCorrect, picked, milliseconds }) =>
    !isCorrect && picked !== null && milliseconds < RUSHED_ANSWER;

function competencyScore({ id, name, color }, test) {
    const { correct, total } = test.byCompetency[id];
    return scoreRow({
        name,
        detail: `${correct} of ${total}`,
        percent: percentOf(correct, total),
        color,
        marker: PASSING_SCORE,
    });
}

/** Counts what changed since the retake before this one, or since WGU attempt 2. */
function comparisonWithLastTime(test) {
    const previousRetake = state.tests
        .filter((other) => other.type === 'retake' && other.time < test.time)
        .at(-1);
    const wasRight = (number) => {
        if (previousRetake) return previousRetake.answers[number].isCorrect;
        const { attempt2, correctIndex } = preAssessmentByNumber[number];
        return attempt2 === correctIndex;
    };
    const answers = Object.entries(test.answers);
    const fixed = answers.filter(([number, answer]) => answer.isCorrect && !wasRight(number)).length;
    const lost = answers.filter(([number, answer]) => !answer.isCorrect && wasRight(number)).length;
    return html`
        <p class="lead">
            Compared with last time: <b class="good-text">${fixed} fixed</b>,
            <b class="bad-text">${lost} lost</b>.
            <button class="text-link" data-go="progress">See every question side by side</button>
        </p>
    `;
}

function newQuestionScore(answers) {
    const newOnes = answers.filter((answer) => answer.isNew);
    const percent = percentOf(newOnes.filter((answer) => answer.isCorrect).length, newOnes.length);
    return html`
        <p class="lead">
            ${newOnes.length} of the ${answers.length} were new to you. On those you scored ${percent}%.
        </p>
    `;
}

function rushWarning(rushedMisses) {
    if (rushedMisses < RUSHED_MISSES_WORTH_A_WARNING) return '';
    return html`
        <p class="note warning">
            ${rushedMisses} of your misses were locked in under 15 seconds. Rushing is costing you points.
        </p>
    `;
}

/** The ones you were most sure about come first. */
function missedRows(test) {
    const misses = Object.entries(test.answers)
        .filter(([, answer]) => !answer.isCorrect)
        .sort(([, a], [, b]) => b.confidence - a.confidence);
    if (!misses.length) return html`<p class="lead">None.</p>`;

    const row = test.type === 'retake' ? retakeReviewRow : mockReviewRow;
    return misses.map(([number, answer]) => row(number, answer));
}

function flaggedRows(test) {
    const flagged = Array.isArray(test.flagged) ? test.flagged : [];
    if (!flagged.length) return '';

    const row = test.type === 'retake' ? retakeReviewRow : mockReviewRow;
    return html`<h2>Flagged questions</h2>${flagged.map((number) => row(number, test.answers[number]))}`;
}
