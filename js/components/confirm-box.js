import { html } from '../helpers/index.js';

/** Asks "are you sure?" with two buttons. Each button is { label, action }. */
export function confirmBox({ title, text, yes, no }) {
    return html`
        <div class="card confirm-box">
            <p><b>${title}</b> ${text}</p>
            <div class="row">
                <button class="button" data-act="${yes.action}">${yes.label}</button>
                <button class="button button-outline" data-act="${no.action}">${no.label}</button>
            </div>
        </div>
    `;
}
