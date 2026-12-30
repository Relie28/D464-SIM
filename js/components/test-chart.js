import { PASSING_SCORE } from '../config.js';
import { preAssessment } from '../data.js';
import { formatDate, html } from '../helpers/index.js';
import { state } from '../state/index.js';

const MOST_BARS = 10;
const PIXELS_PER_PERCENT = 1.2;

/** The space under the bars for their labels, in pixels. */
const LABEL_HEIGHT = 38;

/** A bar for each WGU attempt, retake and mock. Click a retake or mock to open its results. */
export function testChart() {
    const bars = [wguBar('Attempt 1', 'attempt1'), wguBar('Attempt 2', 'attempt2'), ...getTestBars()];
    return html`
        <div class="test-chart">
            ${bars.slice(-MOST_BARS).map(chartBar)}
            <u style="bottom: ${PASSING_SCORE * PIXELS_PER_PERCENT + LABEL_HEIGHT}px">
                <em>${PASSING_SCORE}%</em>
            </u>
        </div>
    `;
}

function wguBar(label, attempt) {
    const correct = preAssessment.filter((entry) => entry[attempt] === entry.correctIndex).length;
    return { label, percent: (correct / preAssessment.length) * 100, type: 'wgu' };
}

function getTestBars() {
    return state.tests
        .filter((test) => test.type === 'retake' || test.type === 'mock')
        .map((test) => ({
            id: test.id,
            type: test.type,
            label: `${test.type === 'retake' ? 'Retake' : 'Fresh'} ${formatDate(test.time)}`,
            percent: (test.correct / test.total) * 100,
        }));
}

function chartBar({ id, type, label, percent }) {
    const content = html`
        <span>${Math.floor(percent)}%</span>
        <i class="${type}" style="height: ${percent * PIXELS_PER_PERCENT}px"></i>
        <small>${label}</small>
    `;
    if (!id) return html`<div class="chart-bar">${content}</div>`;
    return html`<button class="chart-bar" data-act="openTest" data-id="${id}">${content}</button>`;
}
