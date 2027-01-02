import { PASSING_SCORE } from '../config.js';
import { codeWordByNumber, mathSkills, preAssessment, sortSets, terms } from '../data.js';
import { formatClock, html } from '../helpers/index.js';
import { goTo, registerActions } from '../navigation/index.js';
import { discardMock } from '../mocks/index.js';
import { getDrillStatus, getRetakeToDrill, startQuiz } from '../sessions/index.js';
import { canSave, codeWordAccuracy, getTopicWeights, state } from '../state/index.js';
import { levelsList, readinessCard, topicButton } from '../components/index.js';

const WEAK_TOPICS_SHOWN = 5;

registerActions({
    startWeakSpotQuiz: () => startQuiz(),
    openMockStart: ({ type }) => goTo('mockStart', type),
    resumeMock: () => goTo('mock'),
    discardMock: () => {
        discardMock();
        goTo('home');
    },
});

export const homePage = {
    render: () => html`
        <section class="hero">
            <div>
                <h1>PASS<br /><em>MANAGING</em><br />OPERATIONS</h1>
                <p class="lead">
                    Your last two pre-assessments: ${countCorrect('attempt1')} of ${preAssessment.length}, then
                    ${countCorrect('attempt2')} of ${preAssessment.length}. Target: ${PASSING_SCORE}%.
                </p>
            </div>
            ${readinessCard()}
        </section>
        ${!canSave && storageWarning()}
        ${state.activeMock && unfinishedMock(state.activeMock)}
        <section class="mode-grid">${getModes().map(modeCard)}</section>
        <section class="two-columns">
            <div>
                <h2>Your levels</h2>
                ${levelsList()}
            </div>
            <div>
                <h2>Work on these first</h2>
                ${getWeakestTopics().map(weakTopic)}
                <button class="button button-wide" data-act="startWeakSpotQuiz">Quiz me on my weak spots</button>
            </div>
        </section>
    `,
};

function countCorrect(attempt) {
    return preAssessment.filter((entry) => entry[attempt] === entry.correctIndex).length;
}

function storageWarning() {
    return html`
        <p class="note warning">
            This browser is blocking storage, so progress will be lost when you close the page. Try another
            browser.
        </p>
    `;
}

function unfinishedMock({ answers, secondsLeft }) {
    return html`
        <div class="card resume-card">
            <div>
                <b>Unfinished mock</b>
                <small>
                    ${answers.filter(Boolean).length} of ${answers.length} answered,
                    ${formatClock(secondsLeft)} left
                </small>
            </div>
            <div class="row">
                <button class="button" data-act="resumeMock">Resume</button>
                <button class="button button-outline" data-act="discardMock">Discard</button>
            </div>
        </div>
    `;
}

/** The cards in the middle of the page. To add one, add it to this list. */
function getModes() {
    const exampleCount = sortSets.reduce((sum, sortSet) => sum + sortSet.examples.length, 0);
    return [
        {
            title: 'Short quiz',
            text: '10 to 25 questions built from what you miss most, with definitions mixed in. Gets harder as you improve and easier when you struggle.',
            opens: 'data-go="setup"',
            isMain: true,
        },
        {
            title: 'Fresh mock',
            text: '72 new questions, vaguer than WGU’s, in 60 minutes. This is the one that decides if you’re ready.',
            opens: 'data-act="openMockStart" data-type="mock"',
        },
        {
            title: 'Missed-concepts retake',
            text: '81 questions in 2 hours 1 minute, weighted toward the concepts and topics raised by the coaching report.',
            opens: 'data-act="openMockStart" data-type="focus"',
        },
        {
            title: 'Last three sections retake',
            text: '81 questions in 2 hours 1 minute: 34 supply chain, 34 ethics/sustainability and 13 improving efficiency. C1 and C2 are excluded.',
            opens: 'data-act="openMockStart" data-type="lastThree"',
        },
        {
            title: 'Retake my pre-assessment',
            text: getRetakeText(),
            opens: 'data-act="openMockStart" data-type="retake"',
        },
        {
            title: 'Word bank',
            text: `${terms.length} tools, acronyms, formulas and standards in plain English. Study them, then get tested.`,
            opens: 'data-go="must"',
        },
        {
            title: 'Math lab',
            text: `${mathSkills.length} calculations explained step by step, with endless practice.`,
            opens: 'data-go="math"',
        },
        {
            title: 'Sort it',
            text: `${exampleCount} quick examples. Which process? Which waste? Which scope?`,
            opens: 'data-go="sort"',
        },
    ];
}

function getRetakeText() {
    const test = getRetakeToDrill();
    if (!test) return 'The same 72 questions in 60 minutes, compared with attempts 1 and 2.';
    const { cleared, total } = getDrillStatus(test);
    return `Locked until you finish your last retake’s drill: ${cleared} of ${total} cleared.`;
}

function modeCard({ title, text, opens, isMain }) {
    return html`
        <button class="mode-card ${isMain && 'main'}" ${opens}>
            <b>${title}</b>
            <span>${text}</span>
        </button>
    `;
}

function getWeakestTopics() {
    const weights = getTopicWeights();
    return Object.keys(weights)
        .sort((a, b) => weights[b] - weights[a])
        .slice(0, WEAK_TOPICS_SHOWN);
}

function weakTopic(number) {
    const { topic } = codeWordByNumber[number];
    return topicButton(number, `${topic}. Accuracy ${codeWordAccuracy(number).percent}%`);
}
