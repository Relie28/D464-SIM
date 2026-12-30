import { CONFIDENCE, CONFIDENCE_LABELS } from '../config.js';
import { html } from '../helpers/index.js';

const CHOICES = [CONFIDENCE.GUESS, CONFIDENCE.FAIRLY_SURE, CONFIDENCE.CERTAIN];

/** Locking in an answer also says how sure you are. */
export function confidenceButtons({ isDisabled }) {
    return html`
        <div class="confidence">
            <span>How sure are you? Tap to lock it in.</span>
            <div>
                ${CHOICES.map(
                    (confidence) => html`
                        <button
                            class="confidence-button"
                            data-act="lockAnswer"
                            data-confidence="${confidence}"
                            ${isDisabled && 'disabled'}
                        >${CONFIDENCE_LABELS[confidence]}</button>
                    `,
                )}
            </div>
        </div>
    `;
}
