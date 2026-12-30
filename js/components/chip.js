import { html } from '../helpers/index.js';

/** A rounded button that can be switched on. attributes holds its data-act and other data. */
export function chip(label, isOn, attributes) {
    return html`<button class="chip" aria-pressed="${Boolean(isOn)}" ${attributes}>${label}</button>`;
}
