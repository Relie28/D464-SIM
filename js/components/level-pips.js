import { HIGHEST_LEVEL } from '../config.js';
import { html } from '../helpers/index.js';

/** Five small blocks that show a level. */
export function levelPips(level, color) {
    const pips = Array.from({ length: HIGHEST_LEVEL }, (_, index) => index < level);
    return html`
        <span class="level-pips" role="img" aria-label="Level ${level} of ${HIGHEST_LEVEL}">
            ${pips.map((isFilled) => html`<i style="${isFilled && `background: ${color}`}"></i>`)}
        </span>
    `;
}
