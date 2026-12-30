import { codeWordByNumber } from '../data.js';
import { escapeHtml, html } from '../helpers/index.js';

/** A row that opens a topic on the Code words page. */
export function topicButton(number, detail) {
    return html`
        <button class="topic-button" data-act="openCodeWord" data-number="${number}">
            <b>${escapeHtml(codeWordByNumber[number].answer)}</b>
            <small>${escapeHtml(detail)}</small>
        </button>
    `;
}
