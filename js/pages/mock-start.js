/**
 * The page before a retake or fresh mock. A retake is locked until the last retake's drill is done.
 */
import { FOCUS_TEST_LENGTH, PASSING_SCORE } from '../config.js';
import { formatDate, html } from '../helpers/index.js';
import { registerActions } from '../navigation/index.js';
import { countTopicsWithNewQuestions, startMock } from '../mocks/index.js';
import { getDrillStatus, getRetakeToDrill } from '../sessions/index.js';
import { state } from '../state/index.js';
import { getDrillLabel, scoreRow } from '../components/index.js';

registerActions({
    startMock: ({ type }) => startMock(type),
});

export const mockStartPage = {
    render: (type) => {
        const testToDrill = type === 'retake' && getRetakeToDrill();
        return testToDrill ? lockedRetake(testToDrill) : startScreen(type);
    },
    canShow: (type) => type === 'mock' || type === 'retake' || type === 'focus' || type === 'lastThree' || type === 'weakThree',
};

const notNowButton = () => html`<button class="button button-outline" data-go="home">Not now</button>`;

function lockedRetake(test) {
    const { total, cleared, percent } = getDrillStatus(test);
    return html`
        <h1 class="page-title">Retake locked</h1>
        <p class="lead">
            Finish the drill from your ${formatDate(test.time)} retake first. You’ve cleared ${cleared} of the
            ${total} you missed.
        </p>
        ${scoreRow({
            name: 'Drill progress',
            detail: 'A right answer you guessed comes back',
            percent,
            color: 'var(--accent)',
        })}
        <div class="row">
            <button class="button button-large" data-act="startTestDrill" data-id="${test.id}">
                ${getDrillLabel(test)}
            </button>
            ${notNowButton()}
        </div>
    `;
}

function startScreen(type) {
    const isRetake = type === 'retake';
    const isFocus = type === 'focus';
    const isLastThree = type === 'lastThree' || type === 'weakThree';
    return html`
        <h1 class="page-title">${isRetake ? 'Retake my pre-assessment' : isFocus ? 'Missed-concepts retake' : isLastThree ? 'Last three sections retake' : 'Fresh mock'}</h1>
        <p class="lead">${isRetake ? retakeIntro() : isFocus ? focusIntro() : isLastThree ? lastThreeIntro() : mockIntro()}</p>
        <ul class="plain-list">
            <li><b>${isFocus || isLastThree ? '2 hours 1 minute' : '60 minutes'}.</b> ${isFocus || isLastThree ? 'About 90 seconds per question, matching the 81-question attempt.' : '50 seconds per question.'}</li>
            <li><b>No feedback until the end.</b> You can skip, flag and go back.</li>
            <li><b>Lock in how sure you are.</b> It separates what you know from what you guess.</li>
            <li><b>${PASSING_SCORE}% to pass.</b> That’s ${Math.ceil((isFocus || isLastThree ? FOCUS_TEST_LENGTH : 72) * PASSING_SCORE / 100)} of ${isFocus || isLastThree ? FOCUS_TEST_LENGTH : 72}.</li>
            ${
                isRetake &&
                html`
                <li>
                    <b>This one doesn’t count toward Ready.</b> You’ve seen these questions and their answers,
                    so a high score proves memory. The fresh mock proves understanding.
                </li>
            `
            }
        </ul>
        <p class="note">
            On attempt 1 you used 95 minutes and got 45. On attempt 2 you used 42 minutes and got 43, and lost
            9 questions you’d had right. Use the whole hour.
        </p>
        ${state.activeMock && html`<p class="note warning">Starting now replaces your unfinished mock.</p>`}
        <div class="row">
            <button class="button button-large" data-act="startMock" data-type="${type}">Start the clock</button>
            ${notNowButton()}
        </div>
    `;
}

function retakeIntro() {
    return 'Your original 72 questions, with the order and the answer choices shuffled so you can’t rely on position.';
}

function mockIntro() {
    return `72 questions in WGU’s proportions: every topic on your pre-assessment, plus tougher ones from the wider subject. ${countTopicsWithNewQuestions()} of them will be questions you haven’t seen.`;
}

function focusIntro() {
    return '81 questions weighted toward the coaching report: supply-chain design, forecasting and capacity, scheduling, integration, takt/cycle time, sustainability and continuous improvement.';
}

function lastThreeIntro() {
    return '81 questions focused on your last three sections: supply chain (34), ethics and sustainability (34), and improving efficiency (13).';
}
