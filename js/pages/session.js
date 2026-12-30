/**
 * The question screen for quizzes, word tests, math, sorting and drills.
 */
import { CONFIDENCE } from '../config.js';
import { codeWordByNumber, mathSkillById, skillAreas, termById } from '../data.js';
import {
    escapeHtml,
    find,
    findAll,
    formatClock,
    html,
    setHtml,
    startTimer,
    stopTimer,
} from '../helpers/index.js';
import { currentPage, registerActions } from '../navigation/index.js';
import { getTimeLimit, getWhyWrong } from '../questions/index.js';
import {
    continueSession,
    finishSession,
    getSkillArea,
    isSessionComplete,
    leaveSession,
    saveCurrentSession,
    session,
    shouldAskBeforeLeaving,
    submitAnswer,
} from '../sessions/index.js';
import { WORD_CATEGORIES, discardOpenSession } from '../state/index.js';
import {
    answerFeedback,
    confidenceButtons,
    confirmBox,
    getSessionPercent,
    levelPips,
    optionList,
    sessionCount,
    sessionPace,
    updateSessionProgress,
} from '../components/index.js';

const SECONDS_LOW = 10;

registerActions({
    continueSession,
    leaveSession,
    closeSession: () => {
        if (isSessionComplete()) finishSession();
        else if (shouldAskBeforeLeaving()) askToLeave();
        else leaveSession();
    },
    stayInSession: () => {
        session.addressToOpen = null;
        setHtml('#leave-box', '');
    },
});

export const sessionPage = {
    render: () => {
        const { question } = session;
        const { color } = skillAreas[getSkillArea(question)];
        return html`
            ${sessionBar(color)}
            <div id="leave-box"></div>
            <p class="pace" id="session-pace" aria-live="polite">${sessionPace()}</p>
            <div class="question-details">
                <span style="color: ${color}">${escapeHtml(getSubjectName(question))}</span>
                ${questionNote(question, color)}
            </div>
            ${
                question.label &&
                html`
                <p class="question-label ${question.label === 'NOW USE IT' && 'highlight'}">
                    ${question.label}
                </p>
            `
            }
            <div class="question-text" id="question-text">${escapeHtml(question.question)}</div>
            ${question.isTyped ? typedAnswerBox() : optionList(question.options, session.selected)}
            <div id="confidence-area">
                ${confidenceButtons({ isDisabled: !question.isTyped && session.selected === null })}
            </div>
            <div id="feedback-area" aria-live="polite"></div>
        `;
    },

    onShow: () => {
        if (session.isAnswered && session.lastOutcome) {
            const outcome = session.lastOutcome;
            if (outcome.question.isTyped) markTypedAnswer(outcome.isCorrect, outcome.typedText);
            else markOptions(outcome);
            setHtml('#confidence-area', '');
            setHtml('#feedback-area', answerFeedback(outcome));
            return;
        }
        session.shownAt = Date.now();
        if (session.question.isTyped) {
            const input = find('#typed-answer');
            input.value = session.typedDraft ?? '';
            input.addEventListener('input', () => {
                session.typedDraft = input.value;
                saveCurrentSession();
            });
            input.focus();
        }
        startQuestionClock();
    },

    canShow: () => false, // A session can only be opened by starting one.

    onBrowserLeave: (address) => {
        if (isSessionComplete()) {
            finishSession();
            return 'handled';
        }
        const isAlreadyAsking = find('#leave-box').innerHTML !== '';
        if (shouldAskBeforeLeaving() && !isAlreadyAsking) {
            session.addressToOpen = address;
            askToLeave();
            return 'stay';
        }
        discardOpenSession();
        return 'leave';
    },
};

function sessionBar(color) {
    const closeLabel = session.testId ? 'Pause this drill' : 'Leave without counting this session';
    return html`
        <div class="session-bar" style="--competency-color: ${color}">
            <button class="close-button" data-act="closeSession" aria-label="${closeLabel}">✕</button>
            <div class="session-track">
                <i id="session-bar" style="width: ${getSessionPercent()}%"></i>
            </div>
            <span id="clock"></span>
            <span class="session-count" id="session-count">${sessionCount()}</span>
        </div>
    `;
}

function typedAnswerBox() {
    return html`
        <input
            id="typed-answer"
            class="typed-answer"
            placeholder="Type your answer"
            aria-labelledby="question-text"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
        />
    `;
}

function getSubjectName(question) {
    if (question.isWordBank) return WORD_CATEGORIES[termById[question.termId].category];
    if (question.mathId) return mathSkillById[question.mathId].name;
    return codeWordByNumber[question.codeWord ?? question.topicNumber].topic;
}

/** Drills say where the question came from. Quizzes and word tests show its level. */
function questionNote(question, color) {
    if (session.kind === 'drill')
        return html`<span class="question-level">${escapeHtml(question.cameFrom)}</span>`;
    if (session.kind === 'math' || session.kind === 'sort') return '';
    return html`
        <span class="question-level">LEVEL ${question.level} ${levelPips(question.level, color)}</span>
    `;
}

function askToLeave() {
    setHtml(
        '#leave-box',
        confirmBox({
            title: 'Leave this session?',
            text: 'Nothing you answered in it will count.',
            yes: { label: 'Leave', action: 'leaveSession' },
            no: { label: 'Keep going', action: 'stayInSession' },
        }),
    );
    window.scrollTo(0, 0);
}

function startQuestionClock() {
    let secondsLeft = getTimeLimit(session.question, session.kind);
    if (!secondsLeft) return;

    const clock = find('#clock');
    clock.textContent = formatClock(secondsLeft);
    startTimer(() => {
        secondsLeft -= 1;
        clock.textContent = formatClock(Math.max(0, secondsLeft));
        clock.classList.toggle('danger', secondsLeft <= SECONDS_LOW);
        if (secondsLeft <= 0) lockSessionAnswer(CONFIDENCE.RAN_OUT_OF_TIME);
    });
}

/* ---------- Answering ---------- */

export function pickSessionOption(index) {
    if (session.isAnswered) return;
    session.selected = index;
    saveCurrentSession();
}

/** Checks the answer and shows the feedback without redrawing the whole page. */
export function lockSessionAnswer(confidence) {
    if (currentPage !== 'session') return;
    const outcome = submitAnswer(confidence, find('#typed-answer')?.value);
    if (!outcome) {
        find('#typed-answer')?.focus();
        return;
    }
    stopTimer();
    updateSessionProgress();
    if (outcome.question.isTyped) markTypedAnswer(outcome.isCorrect, outcome.typedText);
    else markOptions(outcome);
    setHtml('#confidence-area', '');
    setHtml('#feedback-area', answerFeedback(outcome));
    showFeedback();
}

function markTypedAnswer(isCorrect, typedText) {
    const input = find('#typed-answer');
    input.value = typedText ?? '';
    input.disabled = true;
    input.classList.add(isCorrect ? 'good' : 'bad');
}

/** Colors the options and adds a note to each wrong one. */
function markOptions({ question, selected }) {
    findAll('.option').forEach((option, index) => {
        option.disabled = true;
        option.classList.remove('selected');
        if (index === question.correctIndex) option.classList.add('good');
        else if (index === selected) option.classList.add('bad');

        const whyWrong = getWhyWrong(question, index);
        if (!whyWrong) return;
        const note = html`<em class="why-wrong">${escapeHtml(whyWrong)}</em>`;
        option.querySelector('span').insertAdjacentHTML('beforeend', note);
    });
}

function showFeedback() {
    find('#next-button').focus({ preventScroll: true });
}
