import { html } from '../helpers/index.js';

/** A horizontal bar. marker draws a line at a percentage, such as the passing score. */
export function progressBar(percent, color, marker) {
    const width = Math.max(0, Math.min(100, percent || 0));
    return html`
        <div class="progress-bar">
            <b style="width: ${width}%; background: ${color}"></b>
            ${marker && html`<u style="left: ${marker}%"></u>`}
        </div>
    `;
}
