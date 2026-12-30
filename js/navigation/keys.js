/**
 * Keyboard shortcuts while answering questions:
 *     1 to 9   pick an option
 *     G, S, C  lock in as Guess, Fairly sure or Certain
 *     Enter    lock in a typed answer as Fairly sure
 */
import { CONFIDENCE } from '../config.js';
import { find, findAll } from '../helpers/index.js';
import { currentPage } from './router.js';

const CONFIDENCE_KEYS = { g: CONFIDENCE.GUESS, s: CONFIDENCE.FAIRLY_SURE, c: CONFIDENCE.CERTAIN };

export function listenForKeys() {
    document.addEventListener('keydown', (event) => {
        const isAnswering = currentPage === 'session' || currentPage === 'mock';
        if (!isAnswering || event.ctrlKey || event.metaKey || event.altKey) return;

        const isTyping = event.target.id === 'typed-answer';
        if (isTyping) {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            clickConfidence(CONFIDENCE.FAIRLY_SURE);
            return;
        }
        if (/^[1-9]$/.test(event.key)) clickOption(Number(event.key) - 1);

        const confidence = CONFIDENCE_KEYS[event.key.toLowerCase()];
        if (confidence) clickConfidence(confidence);
    });
}

/** Clicking a disabled button does nothing, so these are safe at any time. */
function clickOption(index) {
    findAll('.option')[index]?.click();
}

function clickConfidence(confidence) {
    find(`.confidence-button[data-confidence="${confidence}"]`)?.click();
}
