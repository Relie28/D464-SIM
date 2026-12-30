import { LEVEL_NAMES, WORD_LEVEL_NAMES } from '../config.js';
import { skillAreas } from '../data.js';
import { html } from '../helpers/index.js';
import { getLevel } from '../state/index.js';
import { levelPips } from './level-pips.js';

/** Your level in each competency and the word bank. */
export function levelsList() {
    return Object.values(skillAreas).map((area) => {
        const level = getLevel(area.id);
        const names = area.id === 'wordBank' ? WORD_LEVEL_NAMES : LEVEL_NAMES;
        return html`
            <div class="level-row">
                <div>
                    <b>${area.shortName}</b>
                    <small>${area.weight ? `${area.weight}% of the assessment` : 'Tools, terms and standards'}</small>
                </div>
                <div class="level-side">
                    ${levelPips(level, area.color)}
                    <small>${names[level]}</small>
                </div>
            </div>
        `;
    });
}
