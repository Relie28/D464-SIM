import { escapeHtml, html } from '../helpers/index.js';
import { getWhyWrong } from '../questions/index.js';

/** A numbered list of steps. */
export function stepList(steps) {
    return html`<ol class="steps">${steps.map((step) => html`<li>${escapeHtml(step)}</li>`)}</ol>`;
}

/** An explanation is either one piece of text or a list of steps. */
export function explanationText(explanation) {
    const steps = Array.isArray(explanation) ? explanation : [explanation];
    return steps.length > 1 ? stepList(steps) : html`<p>${escapeHtml(steps[0])}</p>`;
}

/** Why each of the other options is wrong. */
export function otherOptions(question) {
    return html`
        <ul class="other-options">
            ${question.options.map((option, index) => otherOption(option, getWhyWrong(question, index)))}
        </ul>
    `;
}

function otherOption(option, whyWrong) {
    return whyWrong && html`<li><b>${escapeHtml(option)}</b> ${escapeHtml(whyWrong)}</li>`;
}

/** The same list for a question from the WGU pre-assessment. */
export function preAssessmentOtherOptions({ options, correctIndex }) {
    return html`
        <ul class="other-options">
            ${options
                .filter((_, index) => index !== correctIndex)
                .map(
                    (option) =>
                        html`<li><b>${escapeHtml(option.text)}</b> ${escapeHtml(option.whyWrong)}</li>`,
                )}
        </ul>
    `;
}
