/**
 * Small helpers for building and finding HTML.
 */

/**
 * Builds a string of HTML from a template.
 * Lists are joined, and empty values (null, undefined, false) are left out, so this works:
 *     html`<ul>${items.map((item) => html`<li>${item}</li>`)}</ul>`
 *
 * It does not escape text. Wrap study content and anything typed in escapeHtml().
 */
export function html(strings, ...values) {
    return strings.reduce((result, text, index) => result + toText(values[index - 1]) + text);
}

function toText(value) {
    if (value === null || value === undefined || value === false) return '';
    return Array.isArray(value) ? value.map(toText).join('') : String(value);
}

const ESCAPED_CHARACTERS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/** Makes text safe to put inside HTML. */
export function escapeHtml(text) {
    return String(text ?? '').replace(/[&<>"]/g, (character) => ESCAPED_CHARACTERS[character]);
}

/** Finds the first element that matches a CSS selector. */
export function find(selector) {
    return document.querySelector(selector);
}

/** Finds every element that matches a CSS selector. */
export function findAll(selector) {
    return [...document.querySelectorAll(selector)];
}

/** Replaces what's inside an element, if it's on the page. */
export function setHtml(selector, content) {
    const element = find(selector);
    if (element) element.innerHTML = content;
}
