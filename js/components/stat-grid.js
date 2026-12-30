import { html } from '../helpers/index.js';

/** A row of big numbers. Each stat is { value, label, color }, and color is optional. */
export function statGrid(stats) {
    return html`
        <div class="stat-grid">
            ${stats.map(
                ({ value, label, color }) => html`
                    <div>
                        <b style="${color && `color: ${color}`}">${value}</b>
                        <small>${label}</small>
                    </div>
                `,
            )}
        </div>
    `;
}
