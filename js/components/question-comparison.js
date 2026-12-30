/**
 * All 72 pre-assessment questions, comparing both WGU attempts with your retakes.
 */
import { CONFIDENCE_LABELS, PASSING_SCORE } from '../config.js';
import { codeWordByNumber, preAssessment } from '../data.js';
import { escapeHtml, formatDate, html } from '../helpers/index.js';
import { codeWordAccuracy, state } from '../state/index.js';
import { accuracyTag, getAccuracyColor } from './accuracy.js';
import { chip } from './chip.js';
import { preAssessmentOtherOptions } from './explanation.js';
import { codeWordBox } from './reference-box.js';

const RETAKES_SHOWN = 4;
const STATUS_NAMES = { solid: 'Solid', fixed: 'Fixed', lost: 'Lost', missing: 'Still missing' };
const FILTERS = ['all', 'missing', 'lost', 'fixed', 'solid'];

/** filter is 'all' or a status. order is 'number' or 'accuracy'. */
export function questionComparison({ filter, order }) {
    const rows = getRows(order);
    const average = rows.reduce((sum, row) => sum + row.accuracy.percent, 0) / rows.length;
    const passing = rows.filter((row) => row.accuracy.percent >= PASSING_SCORE).length;
    return html`
        <p class="lead">
            Each percentage counts every answer you’ve given on that question or its topic: both WGU
            attempts, retakes, quizzes, mocks and drills, repeats included. The average across all
            ${rows.length} is <b style="color: ${getAccuracyColor(average)}">${Math.round(average)}%</b>,
            and ${passing} of ${rows.length} are at ${PASSING_SCORE}% or higher.
        </p>
        <div class="row">
            ${chip('Question order', order === 'number', 'data-act="orderQuestions" data-order="number"')}
            ${chip('Lowest accuracy first', order === 'accuracy', 'data-act="orderQuestions" data-order="accuracy"')}
        </div>
        <div class="row">
            ${FILTERS.map((name) => filterChip(name, rows, filter))}
        </div>
        ${rows.filter((row) => filter === 'all' || row.status === filter).map(comparisonRow)}
    `;
}

function filterChip(name, rows, currentFilter) {
    const count = name === 'all' ? rows.length : rows.filter((row) => row.status === name).length;
    const label = `${name === 'all' ? 'All' : STATUS_NAMES[name]} ${count}`;
    return chip(label, name === currentFilter, `data-act="filterQuestions" data-filter="${name}"`);
}

function getRows(order) {
    const rows = preAssessment.map((entry) => {
        const history = getHistory(entry);
        return { entry, history, status: getStatus(history), accuracy: codeWordAccuracy(entry.number) };
    });
    const byNumber = (a, b) => a.entry.number - b.entry.number;
    const byAccuracy = (a, b) => a.accuracy.percent - b.accuracy.percent || byNumber(a, b);
    return rows.sort(order === 'accuracy' ? byAccuracy : byNumber);
}

const getRetakes = () => state.tests.filter((test) => test.type === 'retake');

/** Whether each try was right, oldest first: both WGU attempts, then every retake. */
function getHistory({ number, attempt1, attempt2, correctIndex }) {
    return [
        attempt1 === correctIndex,
        attempt2 === correctIndex,
        ...getRetakes().map((test) => test.answers[number].isCorrect),
    ];
}

function getStatus(history) {
    const isRightNow = history.at(-1);
    const earlier = history.slice(0, -1);
    if (isRightNow) return earlier.every(Boolean) ? 'solid' : 'fixed';
    return earlier.some(Boolean) ? 'lost' : 'missing';
}

function comparisonRow({ entry, history, status, accuracy }) {
    const { number, question, options, correctIndex, attempt1, attempt2 } = entry;
    const marks = [...history.slice(0, 2), ...history.slice(2).slice(-RETAKES_SHOWN)];
    return html`
        <details class="review-row comparison-row">
            <summary>
                <span>${number}. ${escapeHtml(question)}</span>
                <span class="history-marks">
                    ${marks.map((isRight) => html`<i class="${isRight ? 'right' : 'wrong'}">${isRight ? '✓' : '✕'}</i>`)}
                </span>
                <span class="tag ${status}">${STATUS_NAMES[status]}</span>
                ${accuracyTag(accuracy)}
            </summary>
            <p class="answer-line">
                ${accuracy.correct} right out of ${accuracy.total} answers =
                <b style="color: ${getAccuracyColor(accuracy.percent)}">${accuracy.percent}%</b>
            </p>
            <p class="answer-line"><b>Answer:</b> ${escapeHtml(options[correctIndex].text)}</p>
            <ul class="pick-list">
                ${pickLine('Attempt 1', options[attempt1].text, attempt1 === correctIndex)}
                ${pickLine('Attempt 2', options[attempt2].text, attempt2 === correctIndex)}
                ${getRetakes()
                    .slice(-RETAKES_SHOWN)
                    .map((test) => retakePickLine(test, entry))}
            </ul>
            <h3>Why the others are wrong</h3>
            ${preAssessmentOtherOptions(entry)}
            ${codeWordBox(codeWordByNumber[number])}
        </details>
    `;
}

function retakePickLine(test, { number, options }) {
    const { picked, confidence, isCorrect } = test.answers[number];
    const text =
        picked === null
            ? 'no answer'
            : `${options[picked].text} (${CONFIDENCE_LABELS[confidence].toLowerCase()})`;
    return pickLine(`Retake ${formatDate(test.time)}`, text, isCorrect);
}

function pickLine(name, text, isRight) {
    return html`<li class="${isRight ? 'good-text' : 'bad-text'}">${name}: ${escapeHtml(text)}</li>`;
}
