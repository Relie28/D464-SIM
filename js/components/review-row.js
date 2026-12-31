/**
 * Rows that open to show what you picked, the right answer and why.
 */
import { CONFIDENCE, CONFIDENCE_LABELS } from '../config.js';
import { codeWordByNumber, preAssessmentByNumber } from '../data.js';
import { escapeHtml, html } from '../helpers/index.js';
import { codeWordAccuracy, questionAccuracy } from '../state/index.js';
import { accuracyTag } from './accuracy.js';
import { explanationText, otherOptions, preAssessmentOtherOptions } from './explanation.js';
import { glossary } from './glossary.js';
import { codeWordBox, referenceBox, termBox } from './reference-box.js';

const inWords = (confidence) => CONFIDENCE_LABELS[confidence].toLowerCase();

const rightAnswerLine = (text) => html`<p class="answer-line"><b>Answer:</b> ${escapeHtml(text)}</p>`;

function pickedLine(text, confidence, isCorrect = false) {
    if (text === null) return html`<p class="answer-line bad">No answer</p>`;
    return html`
        <p class="answer-line ${isCorrect ? 'good' : 'bad'}">
            <b>You picked:</b> ${escapeHtml(text)} (${inWords(confidence)})
        </p>
    `;
}

/** One question from a quiz or drill. */
export function reviewRow({ question, selected, confidence }) {
    const { options, correctIndex, isTyped } = question;
    const pickedText = selected === null ? null : options[selected];
    const showPicked = !isTyped && selected !== correctIndex;
    return html`
        <details class="review-row">
            <summary>
                <span>${escapeHtml(question.question)}</span>
                ${accuracyTag(questionAccuracy(question))}
            </summary>
            ${rightAnswerLine(options[correctIndex])}
            ${showPicked && pickedLine(pickedText, confidence)}
            ${explanationText(question.explanation)}
            ${!isTyped && otherOptions(question)}
            ${referenceBox(question)}
            ${glossary(question)}
        </details>
    `;
}

/** One question missed on a retake. */
export function retakeReviewRow(number, answer) {
    const entry = preAssessmentByNumber[number];
    const pickedText = answer.picked === null ? null : entry.options[answer.picked].text;
    return html`
        <details class="review-row">
            <summary>
                <span>${number}. ${escapeHtml(entry.question)}</span>
                ${accuracyTag(codeWordAccuracy(number))}
            </summary>
            ${rightAnswerLine(entry.options[entry.correctIndex].text)}
            ${pickedLine(pickedText, answer.confidence, answer.isCorrect)}
            ${preAssessmentOtherOptions(entry)}
            ${codeWordBox(codeWordByNumber[number])}
        </details>
    `;
}

/** One question missed on a fresh mock. */
export function mockReviewRow(number, answer) {
    const wasCertain = !answer.isCorrect && answer.confidence === CONFIDENCE.CERTAIN;
    return html`
        <details class="review-row">
            <summary>
                <span>${escapeHtml(answer.question)}</span>
                ${wasCertain && html`<em class="tag lost">Certain</em>`}
                ${accuracyTag(codeWordAccuracy(number))}
            </summary>
            ${rightAnswerLine(answer.correctAnswer)}
            ${pickedLine(answer.picked, answer.confidence, answer.isCorrect)}
            ${explanationText(answer.explanation)}
            ${answer.options && otherOptions(answer)}
            ${answer.termIds ? termBox(answer.termIds) : codeWordBox(codeWordByNumber[number])}
        </details>
    `;
}
