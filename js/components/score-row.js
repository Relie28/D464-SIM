import { html } from '../helpers/index.js';
import { progressBar } from './progress-bar.js';

/** A name, a bar and a percentage on one line. */
export function scoreRow({ name, detail, percent, color, marker }) {
    return html`
        <div class="score-row">
            <div>
                <b>${name}</b>
                <small>${detail}</small>
            </div>
            ${progressBar(percent, color, marker)}
            <b class="score-percent">${percent}%</b>
        </div>
    `;
}
