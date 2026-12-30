import { codeWordByNumber, termById } from '../data.js';
import { escapeHtml, html } from '../helpers/index.js';

/** Everything to learn about one topic: its term, clue, why and trap. */
export function codeWordBox(codeWord) {
    const term = termById[codeWord.termId];
    return html`
        <dl class="reference-box">
            <dt>In plain words</dt>
            <dd>
                <b class="term-name">${escapeHtml(term.name)}:</b>
                ${escapeHtml(term.definition)}.
                <span class="example">${escapeHtml(term.example)}</span>
            </dd>
            <dt>Clue</dt>
            <dd>${escapeHtml(codeWord.clue)} → <b>${escapeHtml(codeWord.answer)}</b></dd>
            <dt>Why</dt>
            <dd>${escapeHtml(codeWord.why)}</dd>
            <dt>Trap</dt>
            <dd>${escapeHtml(codeWord.trap)}</dd>
            ${
                codeWord.note &&
                html`
                <dt>Heads up</dt>
                <dd>${escapeHtml(codeWord.note)}</dd>
            `
            }
        </dl>
    `;
}

/** Definitions and examples for a list of term ids. */
export function termBox(termIds) {
    return html`
        <dl class="reference-box term-list">
            ${termIds.map((id) => {
                const { name, definition, example } = termById[id];
                return html`
                    <dt>${escapeHtml(name)}</dt>
                    <dd>${escapeHtml(definition)}. <span class="example">${escapeHtml(example)}</span></dd>
                `;
            })}
        </dl>
    `;
}

/** The box that fits a question, if it has one. */
export function referenceBox(question) {
    if (termById[question.sortTermId]) return termBox([question.sortTermId]);
    if (question.termIds) return termBox(question.termIds);
    return question.codeWord ? codeWordBox(codeWordByNumber[question.codeWord]) : '';
}
