import { escapeHtml, html } from '../helpers/index.js';
import { accuracyTag } from './accuracy.js';

/** A clickable card with your accuracy on it, used for math skills and sorting sets. */
export function choiceCard({ action, id, name, detail, accuracy }) {
    return html`
        <button class="choice-card" data-act="${action}" data-id="${id}">
            <span>
                <b>${escapeHtml(name)}</b>
                <small>${escapeHtml(detail)}</small>
            </span>
            ${accuracyTag(accuracy)}
        </button>
    `;
}
