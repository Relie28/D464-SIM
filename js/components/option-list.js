import { escapeHtml, html } from '../helpers/index.js';

const LETTERS = 'ABCDEFGHI';

/** The answer choices for a question. */
export function optionList(options, selected = null) {
    return html`
        <div class="options" role="radiogroup" aria-labelledby="question-text">
            ${options.map((option, index) => {
                const isSelected = index === selected;
                return html`
                    <button
                        class="option ${isSelected && 'selected'}"
                        role="radio"
                        aria-checked="${isSelected ? 'true' : 'false'}"
                        data-act="pickOption"
                        data-index="${index}"
                    >
                        <i>${LETTERS[index]}</i>
                        <span>${escapeHtml(option)}</span>
                    </button>
                `;
            })}
        </div>
    `;
}
