/**
 * One listener handles every click in the app.
 *
 *     <button data-go="home">            opens a page
 *     <button data-act="startQuiz">      runs an action
 *     <button data-act="openSkill" data-id="eoq">   passes details to the action
 *
 * Each page registers its own actions. An action receives the button's data (such as
 * { id: 'eoq' }) and the button itself.
 */
import { goTo } from './router.js';

const actions = {};

export function registerActions(newActions) {
    Object.assign(actions, newActions);
}

export function listenForClicks() {
    document.addEventListener('click', (event) => {
        const button = event.target.closest('[data-act], [data-go]');
        if (!button || button.disabled) return;

        if (button.dataset.go) goTo(button.dataset.go);
        else actions[button.dataset.act]?.(button.dataset, button);
    });
}
