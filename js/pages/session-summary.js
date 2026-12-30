/**
 * The results shown after a session.
 */
import { CONFIDENCE, PASSING_SCORE } from '../config.js';
import { html, percentOf } from '../helpers/index.js';
import { registerActions } from '../navigation/index.js';
import {
    hasFinishedSession,
    isSureAndRight,
    reopenFinishedSession,
    repeatSession,
    session,
    startDrill,
} from '../sessions/index.js';
import { findTest } from '../state/index.js';
import { reviewRow, statGrid } from '../components/index.js';

registerActions({
    repeatSession,
    drillMissedQuestions: () => startDrill(getQuestionsToDrill(), 'what you missed'),
});

export const sessionSummaryPage = {
    render: () => {
        reopenFinishedSession();
        return session.kind === 'drill' ? drillSummary() : quizSummary();
    },
    canShow: hasFinishedSession,
};

const getStruggles = () => session.results.filter((result) => !isSureAndRight(result));
const getMisses = () => session.results.filter((result) => !result.isCorrect);

function getQuestionsToDrill() {
    const results = session.kind === 'drill' ? getStruggles() : getMisses();
    return results.map((result) => result.question);
}

const homeButton = () => html`<button class="button button-outline" data-go="home">Home</button>`;

/* ---------- Quizzes, word tests, math and sorting ---------- */

function quizSummary() {
    const { kind, total, results, skill } = session;
    const misses = getMisses();
    const correct = results.length - misses.length;
    const percent = percentOf(correct, results.length);
    const luckyGuesses = results.filter(
        (result) => result.isCorrect && result.confidence === CONFIDENCE.GUESS,
    ).length;

    return html`
        <h1 class="page-title">${getTitle(percent)}</h1>
        ${statGrid([
            {
                value: `${percent}%`,
                label: `${correct} of ${results.length}`,
                color: percent >= PASSING_SCORE ? 'var(--good)' : 'var(--bad)',
            },
            { value: getKindScore('keyword'), label: 'Keywords' },
            { value: getKindScore('understanding'), label: 'Understanding' },
            { value: luckyGuesses, label: 'Lucky guesses' },
        ])}
        <div class="row">
            <button class="button" data-act="repeatSession">
                ${kind === 'math' ? 'More problems' : `Another ${total}`}
            </button>
            ${
                skill &&
                html`
                <button class="button button-outline" data-act="openSkill" data-id="${skill.id}">
                    See the steps again
                </button>
            `
            }
            ${
                misses.length > 0 &&
                html`
                <button class="button button-outline" data-act="drillMissedQuestions">
                    Drill the ${misses.length} I just missed
                </button>
            `
            }
            ${homeButton()}
        </div>
        ${
            misses.length
                ? html`<h2>What you missed</h2>${misses.map(reviewRow)}`
                : html`<p class="lead">Nothing missed. Go for a longer quiz or a fresh mock.</p>`
        }
    `;
}

function getTitle(percent) {
    if (percent >= PASSING_SCORE) return 'On target';
    return percent >= 70 ? 'Getting there' : 'Keep working';
}

function getKindScore(kind) {
    const results = session.results.filter((result) => result.question.kind === kind);
    if (!results.length) return '–';
    return `${percentOf(results.filter((result) => result.isCorrect).length, results.length)}%`;
}

/* ---------- Drills ---------- */

function drillSummary() {
    const { index, total, results, testId } = session;
    const struggles = getStruggles();
    return html`
        <h1 class="page-title">Drill complete</h1>
        ${statGrid([
            { value: index, label: `of ${total} cleared`, color: 'var(--good)' },
            { value: results.length - struggles.length, label: 'Right on the first try' },
            { value: struggles.length, label: 'Needed another try' },
        ])}
        ${testId ? testDrillButtons(findTest(testId)) : quickDrillButtons(struggles.length)}
        ${
            struggles.length
                ? html`<h2>The ones to review</h2>${struggles.map(reviewRow)}`
                : html`<p class="lead">Every one right on the first try.</p>`
        }
    `;
}

/** A test's drill can't be repeated, so this points to a new test. */
function testDrillButtons(test) {
    const startLabel = test.type === 'retake' ? 'Start a new retake' : 'Start a new mock';
    return html`
        <p class="lead">
            100%. This drill is finished and locked. To drill new misses, take a new test.
        </p>
        <div class="row">
            <button class="button" data-act="openMockStart" data-type="${test.type}">${startLabel}</button>
            <button class="button button-outline" data-act="openTest" data-id="${test.id}">
                Back to that test
            </button>
            ${homeButton()}
        </div>
    `;
}

function quickDrillButtons(struggleCount) {
    return html`
        <div class="row">
            ${
                struggleCount > 0 &&
                html`
                <button class="button" data-act="drillMissedQuestions">
                    Drill the ${struggleCount} I struggled with
                </button>
            `
            }
            <button class="button button-outline" data-act="repeatSession">Repeat this drill</button>
            ${homeButton()}
        </div>
    `;
}
