/**
 * The box shown after each answer: right or wrong, why, and what to learn from it.
 */
import { CONFIDENCE } from '../config.js';
import { escapeHtml, html } from '../helpers/index.js';
import { getSkillArea, isSessionComplete, session } from '../sessions/index.js';
import { getLevel } from '../state/index.js';
import { accuracyBox } from './accuracy.js';
import { explanationText } from './explanation.js';
import { glossary } from './glossary.js';
import { levelChange } from './level-change.js';
import { referenceBox } from './reference-box.js';

/** Answers faster than this are pointed out when they're wrong. */
const RUSHED_MILLISECONDS = 8000;

/** outcome comes from submitAnswer(). */
export function answerFeedback(outcome) {
    const { question, isCorrect } = outcome;
    const answer = question.options[question.correctIndex];
    const level = getLevel(getSkillArea(question));
    return html`
        <div class="feedback ${isCorrect ? 'is-correct' : 'is-wrong'}">
            <p class="verdict">
                ${getVerdict(outcome)}
                ${levelChange(outcome.levelChange, level)}
            </p>
            ${question.isTyped && !isCorrect && html`<p>Answer: <b>${escapeHtml(answer)}</b></p>`}
            <div class="why-right">
                <b>${getExplanationTitle(outcome, answer)}</b>
                ${explanationText(question.explanation)}
            </div>
            ${getTips(outcome).map((tip) => html`<p class="tip">${tip}</p>`)}
            ${accuracyBox(question)}
            ${referenceBox(question)}
            ${glossary(question)}
        </div>
        <button class="button button-large" id="next-button" data-act="continueSession">
            ${isSessionComplete() ? 'See results' : 'Next question'}
        </button>
    `;
}

function getVerdict({ isCorrect, confidence }) {
    if (isCorrect) return 'Correct';
    return confidence === CONFIDENCE.RAN_OUT_OF_TIME ? 'Time’s up' : 'Not this one';
}

function getExplanationTitle({ question, isCorrect }, answer) {
    if (isCorrect) return 'Why it’s right';
    return question.isTyped ? 'Why the answer is' : `Why the answer is “${escapeHtml(answer)}”`;
}

function getTips({ question, isCorrect, confidence, milliseconds, isCleared }) {
    const tips = [];
    const isGuess = confidence === CONFIDENCE.GUESS;
    const answeredInTime = confidence !== CONFIDENCE.RAN_OUT_OF_TIME;

    if (!isCorrect && confidence === CONFIDENCE.CERTAIN) {
        tips.push(
            'You were certain. That makes this a wrong rule, not a slip, so read the explanation twice.',
        );
    }
    if (!isCorrect && answeredInTime && !question.isTyped && milliseconds < RUSHED_MILLISECONDS) {
        const seconds = Math.round(milliseconds / 1000);
        tips.push(`You locked that in after ${seconds} seconds. Slow down and find the clue first.`);
    }
    if (session.kind === 'drill' && !isCleared) {
        tips.push(
            isCorrect
                ? 'Right, but you guessed, so it comes back in a moment.'
                : 'This one comes back in a moment.',
        );
    }
    if (session.kind !== 'drill' && isCorrect && isGuess) {
        tips.push('Right, but you guessed. It stays on your list.');
    }
    return tips;
}
