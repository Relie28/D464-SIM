/**
 * Picking an option and locking it in. Sessions and mocks share the same buttons.
 */
import { findAll } from '../helpers/index.js';
import { currentPage, registerActions } from '../navigation/index.js';
import { selectMockOption } from '../mocks/index.js';
import { lockMockAnswer } from './mock.js';
import { lockSessionAnswer, pickSessionOption } from './session.js';

registerActions({
    pickOption: ({ index }) => pickOption(Number(index)),
    lockAnswer: ({ confidence }) => {
        const lock = currentPage === 'mock' ? lockMockAnswer : lockSessionAnswer;
        lock(Number(confidence));
    },
});

function pickOption(index) {
    if (currentPage === 'mock') selectMockOption(index);
    else pickSessionOption(index);

    findAll('.option').forEach((option, position) => {
        option.classList.toggle('selected', position === index);
        option.setAttribute('aria-checked', String(position === index));
    });
    for (const button of findAll('.confidence-button')) button.disabled = false;
    for (const button of findAll('[data-act="nextMockAnswer"]')) button.disabled = false;
}
