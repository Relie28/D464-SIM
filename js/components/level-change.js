import { html } from '../helpers/index.js';

/** "▲ Up to level 3", or nothing when the level didn't move. */
export function levelChange(change, level) {
    if (!change) return '';
    const isUp = change > 0;
    return html`
        <span class="level-change ${isUp ? 'up' : 'down'}">
            ${isUp ? '▲ Up' : '▼ Down'} to level ${level}
        </span>
    `;
}
