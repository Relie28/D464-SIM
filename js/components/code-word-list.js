import { codeWordsIn, competencies, preAssessmentByNumber, termById } from '../data.js';
import { escapeHtml, html } from '../helpers/index.js';
import { codeWordAccuracy, getWguStatus } from '../state/index.js';
import { accuracyTag } from './accuracy.js';
import { preAssessmentOtherOptions } from './explanation.js';
import { codeWordBox } from './reference-box.js';

/** onlyMissed hides topics you got right on both WGU attempts. openNumber is the topic to show open. */
export function codeWordList({ onlyMissed, search, openNumber }) {
    const isShown = (codeWord) =>
        (!onlyMissed || getWguStatus(codeWord.number) !== 'solid' || codeWord.number === openNumber) &&
        getCodeWordSearchText(codeWord).includes(search.toLowerCase());

    const groups = competencies.map((competency) => {
        const shown = codeWordsIn(competency.id).filter(isShown);
        if (!shown.length) return '';
        return html`
            <h2 style="color: ${competency.color}">${competency.name}</h2>
            ${shown.map((codeWord) => codeWordRow(codeWord, codeWord.number === openNumber))}
        `;
    });
    return groups.join('') || html`<p class="lead">No match. Try a different word.</p>`;
}

function getCodeWordSearchText({ clue, answer, topic, why, termId }) {
    return [clue, answer, topic, why, termById[termId].name].join(' ').toLowerCase();
}

function codeWordRow(codeWord, isOpen) {
    const { number, clue, answer } = codeWord;
    const entry = preAssessmentByNumber[number];
    return html`
        <details class="review-row" id="code-word-${number}" ${isOpen && 'open'}>
            <summary>
                <span>
                    <small>${escapeHtml(clue)}</small>
                    <b>${escapeHtml(answer)}</b>
                </span>
                ${accuracyTag(codeWordAccuracy(number))}
            </summary>
            ${codeWordBox(codeWord)}
            <details class="glossary">
                <summary>The WGU question, option by option</summary>
                <p>${escapeHtml(entry.question)}</p>
                <p><b>Answer:</b> ${escapeHtml(entry.options[entry.correctIndex].text)}</p>
                ${preAssessmentOtherOptions(entry)}
            </details>
            <button
                class="button button-outline button-small"
                data-act="quizOneTopic"
                data-number="${number}"
            >Quiz me on this</button>
        </details>
    `;
}
