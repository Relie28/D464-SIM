import { competencies } from '../data.js';
import { escapeHtml, html } from '../helpers/index.js';
import { getChosenTerms, termAccuracy, wordFilter } from '../state/index.js';
import { accuracyTag } from './accuracy.js';

/** The terms that match the chosen category and search, grouped by competency. */
export function termList() {
    const search = wordFilter.search.toLowerCase();
    const found = getChosenTerms().filter((term) => !search || getTermSearchText(term).includes(search));
    return html`
        <p class="list-count">${found.length} terms</p>
        ${competencies.map((competency) =>
            termGroup(
                competency,
                found.filter((term) => term.competency === competency.id),
            ),
        )}
    `;
}

function getTermSearchText({ name, definition, clue, example, acronym, aliases }) {
    return [name, definition, clue, example, acronym, ...(aliases ?? [])].join(' ').toLowerCase();
}

function termGroup({ name, color }, terms) {
    if (!terms.length) return '';
    return html`
        <h2 style="color: ${color}">${name}</h2>
        <div class="term-grid">${terms.map(termCard)}</div>
    `;
}

function termCard(term) {
    const { name, acronym, acronymMeaning, definition, example, clue, onPreAssessment } = term;
    const accuracy = termAccuracy(term.id);
    const startsWithAcronym = acronym && name.toUpperCase().startsWith(acronym.toUpperCase());
    const meaningAddsSomething = acronym && acronymMeaning.toLowerCase() !== name.toLowerCase();
    return html`
        <div class="term-card">
            <p>
                <b>${escapeHtml(name)}</b>
                ${acronym && !startsWithAcronym && html`<em class="tag acronym">${escapeHtml(acronym)}</em>`}
                ${onPreAssessment && html`<em class="tag on-pre-assessment">Pre-assessment</em>`}
                ${accuracy.total > 0 && accuracyTag(accuracy)}
            </p>
            ${
                meaningAddsSomething &&
                html`<p class="clue">${escapeHtml(acronym)} = ${escapeHtml(acronymMeaning)}</p>`
            }
            <p>${escapeHtml(definition)}.</p>
            <p class="example">${escapeHtml(example)}</p>
            <p class="clue">Clue: ${escapeHtml(clue)}</p>
        </div>
    `;
}
