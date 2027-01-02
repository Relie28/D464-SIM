/**
 * The screen for a retake or fresh mock in progress.
 */
import { MOCK_SECONDS } from '../config.js';
import { escapeHtml, find, formatClock, html, setHtml, startTimer } from '../helpers/index.js';
import { goTo, registerActions } from '../navigation/index.js';
import {
    answerMockQuestion,
    finishMock,
    getSelectedOption,
    goToMockQuestion,
    pauseMock,
    showMockQuestion,
    startTimingQuestion,
    toggleFlag,
} from '../mocks/index.js';
import { saveState, state } from '../state/index.js';
import { confidenceButtons, confirmBox, optionList } from '../components/index.js';

const SECONDS_LOW_IN_MOCK = 5 * 60;
const SECONDS_BETWEEN_SAVES = 5;

/** The question this far ahead or behind schedule changes the message under the bar. */
const QUESTIONS_BEHIND = 1;
const QUESTIONS_AHEAD = 4;

registerActions({
    pauseMock: () => {
        pauseMock();
        goTo('home');
    },
    toggleQuestionGrid: (_, button) => {
        const grid = find('#question-grid');
        grid.hidden = !grid.hidden;
        button.setAttribute('aria-expanded', String(!grid.hidden));
    },
    goToMockQuestion: ({ index }) => goToMockQuestion(Number(index)),
    previousMockQuestion: () => goToMockQuestion(state.activeMock.index - 1),
    skipMockQuestion: () => {
        const { index, questions } = state.activeMock;
        if (index === questions.length - 1) askToFinish();
        else goToMockQuestion(index + 1);
    },
    toggleFlag: (_, button) => {
        const isFlagged = toggleFlag();
        button.textContent = getFlagLabel(isFlagged);
        button.setAttribute('aria-pressed', String(isFlagged));
    },
    nextMockAnswer: () => {
        if (state.activeMock.type === 'focus' || state.activeMock.type === 'lastThree' || state.activeMock.type === 'weakThree') {
            lockMockAnswer(0);
        }
    },
    askToFinish,
    finishMock: () => finishMock(),
    keepGoing: () => setHtml('#finish-box', ''),
});

export const mockPage = {
    render: () => {
        showMockQuestion();
        const mock = state.activeMock;
        const { questions, index } = mock;
        const question = questions[index];
        const selected = getSelectedOption();
        const isLast = index === questions.length - 1;
        const isSimpleAnswerMode = mock.type === 'focus' || mock.type === 'lastThree' || mock.type === 'weakThree';
        return html`
            ${mockBar(mock)}
            ${questionGrid(mock)}
            <div id="finish-box"></div>
            <p class="pace" id="mock-pace"></p>
            <div class="question-text" id="question-text">${escapeHtml(question.question)}</div>
            ${optionList(question.options, selected)}
            ${isSimpleAnswerMode ? '' : confidenceButtons({ isDisabled: selected === null })}
            <div class="row spread">
                ${isSimpleAnswerMode
                    ? html`
                    <button
                        class="button"
                        data-act="nextMockAnswer"
                        ${selected === null && 'disabled'}
                    >${isLast ? 'Submit' : 'Next'}</button>
                    `
                    : html`
                    <button
                        class="button button-outline"
                        data-act="previousMockQuestion"
                        ${index === 0 && 'disabled'}
                    >Back</button>
                    <button
                        class="button button-outline"
                        data-act="toggleFlag"
                        aria-pressed="${mock.flagged[index] ? 'true' : 'false'}"
                    >${getFlagLabel(mock.flagged[index])}</button>
                    <button class="button button-outline" data-act="skipMockQuestion">
                        ${isLast ? 'Review' : 'Skip'}
                    </button>
                    `}
            </div>
        `;
    },

    onShow: () => {
        startTimingQuestion();
        updateMockProgress();
        startMockClock();
    },

    canShow: () => state.activeMock !== null,

    onBrowserLeave: () => {
        pauseMock();
        return 'leave';
    },
};

const getFlagLabel = (isFlagged) => (isFlagged ? '⚑ Flagged' : '⚐ Flag');

function mockBar({ questions, index }) {
    return html`
        <div class="session-bar" style="--competency-color: var(--accent)">
            <button class="close-button" data-act="pauseMock" aria-label="Save and leave">✕</button>
            <div class="session-track"><i id="mock-bar"></i></div>
            <span id="clock"></span>
            <button
                class="session-count"
                data-act="toggleQuestionGrid"
                aria-expanded="false"
                aria-controls="question-grid"
            >${index + 1}/${questions.length} ▾</button>
        </div>
    `;
}

/** Every question number, so you can jump to any of them. */
function questionGrid({ questions, answers, flagged, index }) {
    const cells = questions.map((_, position) => {
        const isAnswered = answers[position];
        const isFlagged = flagged[position];
        return html`
            <button
                class="${isAnswered && 'answered'} ${isFlagged && 'flagged'} ${position === index && 'current'}"
                data-act="goToMockQuestion"
                data-index="${position}"
                aria-label="Question ${position + 1}${isAnswered && ', answered'}${isFlagged && ', flagged'}"
            >${position + 1}</button>
        `;
    });
    return html`
        <div id="question-grid" hidden>
            <div class="question-grid">${cells}</div>
            <button class="button button-wide" data-act="askToFinish">Finish mock</button>
        </div>
    `;
}

/** Runs once a second. It measures real time, so a sleeping tab doesn't stop the clock. */
function startMockClock() {
    let lastTick = Date.now();
    startTimer(() => {
        const mock = state.activeMock;
        const now = Date.now();
        mock.secondsLeft -= (now - lastTick) / 1000;
        lastTick = now;
        updateMockProgress();

        if (Math.round(mock.secondsLeft) % SECONDS_BETWEEN_SAVES === 0) saveState();
        if (mock.secondsLeft <= 0) {
            mock.secondsLeft = 0;
            finishMock(true);
        }
    });
}

function updateMockProgress() {
    const { answers, secondsLeft } = state.activeMock;
    const answered = answers.filter(Boolean).length;
    const clock = find('#clock');
    clock.textContent = formatClock(Math.max(0, secondsLeft));
    clock.classList.toggle('danger', secondsLeft <= SECONDS_LOW_IN_MOCK);
    find('#mock-bar').style.width = `${(answered / answers.length) * 100}%`;
    find('#mock-pace').textContent = getPaceMessage(answered, answers.length, secondsLeft);
}

function getPaceMessage(answered, total, secondsLeft) {
    const secondsLimit = state.activeMock.secondsLimit ?? MOCK_SECONDS;
    const secondsPerQuestion = secondsLimit / total;
    const expected = (secondsLimit - secondsLeft) / secondsPerQuestion;
    const ahead = Math.round(answered - expected);

    if (answered === total) return 'All answered. Check your flags, then finish.';
    if (ahead < -QUESTIONS_BEHIND) return `${-ahead} questions behind pace`;
    if (ahead > QUESTIONS_AHEAD) return `${ahead} ahead of pace. Use the time to reread.`;
    return 'On pace';
}

export function lockMockAnswer(confidence) {
    const isEverythingAnswered = answerMockQuestion(confidence);
    if (isEverythingAnswered) askToFinish();
}

function askToFinish() {
    const { answers, flagged, secondsLeft } = state.activeMock;
    const unanswered = answers.filter((answer) => !answer).length;
    const flags = Object.values(flagged).filter(Boolean).length;
    const text = [
        unanswered ? `${unanswered} unanswered will count as wrong.` : 'Everything is answered.',
        flags ? `${flags} flagged.` : '',
        `${formatClock(secondsLeft)} left.`,
    ];
    setHtml(
        '#finish-box',
        confirmBox({
            title: 'Finish now?',
            text: text.join(' '),
            yes: { label: 'Finish and score', action: 'finishMock' },
            no: { label: 'Keep going', action: 'keepGoing' },
        }),
    );
    find('#finish-box').scrollIntoView({ block: 'center' });
}
