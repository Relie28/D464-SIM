import { PASSING_SCORE, READINESS_RULES } from '../config.js';
import { html } from '../helpers/index.js';
import { getReadiness } from '../state/index.js';

/** The Ready score and its three checks. */
export function readinessCard() {
    const { keywords, understanding, mock, average, isReady } = getReadiness();
    const keywordGoal = READINESS_RULES.keyword.answersNeeded;
    const understandingGoal = READINESS_RULES.understanding.answersNeeded;
    return html`
        <div class="card ${isReady && 'is-ready'}">
            <div class="ready-score">
                ${average !== null && html`<span class="big-number">${Math.round(average)}%</span>`}
                <div>
                    <b>${isReady ? 'READY' : 'NOT READY YET'}</b>
                    <small>${getSummary(isReady, average)}</small>
                </div>
            </div>
            <ul class="ready-checks">
                ${readyCheck('Keywords', keywords, `Answer ${keywordGoal} keyword questions`)}
                ${readyCheck('Understanding', understanding, `Answer ${understandingGoal} scenario questions`)}
                ${readyCheck('Fresh mock in 60 minutes', mock, 'Not taken yet')}
            </ul>
        </div>
    `;
}

function getSummary(isReady, average) {
    if (isReady) {
        return `All three checks are at ${PASSING_SCORE}% or higher. Schedule the real assessment.`;
    }
    if (average === null) {
        return 'Your readiness score appears once you’ve practiced both kinds of question.';
    }
    return 'Average of keywords and understanding';
}

function readyCheck(name, { percent, passed, stillNeeded }, whenEmpty) {
    const progress = stillNeeded ? ` so far. ${stillNeeded} more answers needed` : '';
    return html`
        <li class="${passed && 'passed'}">
            <span>${passed ? '✓' : '○'}</span>
            <div>
                <b>${name}</b>
                <small>${percent === null ? whenEmpty : `${Math.round(percent)}%${progress}`}</small>
            </div>
        </li>
    `;
}
