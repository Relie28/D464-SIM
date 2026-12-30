import { PASSING_SCORE } from '../config.js';
import { html } from '../helpers/index.js';
import { questionAccuracy } from '../state/index.js';
import { progressBar } from './progress-bar.js';

const ALMOST_PASSING = 70;

/** Green at the passing score, yellow when close, red below that. */
export function getAccuracyColor(percent) {
    if (percent >= PASSING_SCORE) return 'var(--good)';
    return percent >= ALMOST_PASSING ? 'var(--warning)' : 'var(--bad)';
}

/** A small colored percentage, or a dash when there are no answers yet. */
export function accuracyTag({ correct, total, percent }) {
    if (!total) return html`<span class="accuracy-tag">–</span>`;
    return html`
        <span
            class="accuracy-tag"
            style="color: ${getAccuracyColor(percent)}"
            title="${correct} of ${total} right"
        >${percent}%</span>
    `;
}

/** The accuracy bar shown under the feedback for a question. */
export function accuracyBox(question) {
    const { correct, total, percent } = questionAccuracy(question);
    if (!total) return '';

    const color = getAccuracyColor(percent);
    const includesWguAttempts = question.codeWord && !question.mathId;
    return html`
        <div class="accuracy-box">
            <span>Your accuracy on this ${getSubject(question)}</span>
            ${progressBar(percent, color, PASSING_SCORE)}
            <b style="color: ${color}">${percent}%</b>
            <small>
                ${correct} of ${total} right${includesWguAttempts && ', counting both WGU attempts'}
            </small>
        </div>
    `;
}

function getSubject(question) {
    if (question.mathId) return 'math skill';
    return question.codeWord ? 'question’s topic' : 'term';
}
