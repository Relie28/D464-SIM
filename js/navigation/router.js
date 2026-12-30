/**
 * Shows pages, and makes the browser's Back and Forward buttons work.
 *
 * A page is an object:
 *     render(argument)         returns the page's HTML (required)
 *     onShow(argument)         runs after the HTML is on the page
 *     canShow(argument)        returns false if the page can't be opened from its address right now
 *     onBrowserLeave(address)  runs when Back or Forward leaves the page. Returns
 *                              'leave' to go ahead, 'stay' to remain, or 'handled' if it opened a page itself
 *
 * A running session or mock is a single step in the browser's history, and its results
 * replace it, so Back never lands inside a finished test.
 */
import { find, findAll, setHtml, stopTimer } from '../helpers/index.js';
import { session } from '../sessions/current-session.js';
import { state } from '../state/store.js';
import { findRoute, getAddress } from './routes.js';

const pages = {};
const LIVE_PAGES = ['session', 'mock'];

/** These can't be reopened straight from their address when the app starts. */
const NOT_A_STARTING_PAGE = ['session', 'mock', 'summary'];

const NARROW_SCREEN = 760;

export let currentPage = 'home';

let currentAddress = 'home';
let addressBeforeLivePage = null;
let isGoingBack = false;
let addressAfterGoingBack = null;
const scrollPositions = {};

export function registerPage(name, page) {
    pages[name] = page;
}

/** Opens a page. argument is only needed by some pages, such as goTo('math', 'eoq'). */
export function goTo(page, argument) {
    const previousPage = currentPage;
    if (previousPage !== page) scrollPositions[currentAddress] = window.scrollY;
    updateAddress(getAddress(page, argument), LIVE_PAGES.includes(previousPage));
    showPage(page, argument);
}

/** Draws the current page again without moving the scroll position. */
export function refreshPage() {
    const position = window.scrollY;
    showPage(currentPage, findRoute(currentAddress)?.argument);
    window.scrollTo(0, position);
}

export function startRouter() {
    try {
        history.scrollRestoration = 'manual';
    } catch {
        // Some embedded views don't allow this. The app still works without it.
    }
    window.addEventListener('hashchange', handleAddressChange);

    const address = readAddress();
    const route = findRoute(address);
    if (route && !NOT_A_STARTING_PAGE.includes(route.page) && canShow(route)) {
        currentAddress = address;
        showPage(route.page, route.argument);
        return;
    }
    if (address) replaceAddress('home');
    showPage('home');
}

function showPage(name, argument) {
    const page = pages[name];
    stopTimer();
    currentPage = name;
    setHtml('#app', page.render(argument));
    markMenu(name);
    document.body.classList.toggle('in-session', LIVE_PAGES.includes(name));
    updateResumeBar(name);
    window.scrollTo(0, 0);
    page.onShow?.(argument);
}

function updateResumeBar(page) {
    const bar = find('#resume-session');
    if (!bar || LIVE_PAGES.includes(page)) return setHtml('#resume-session', '');

    if (state.activeMock) {
        const kind = state.activeMock.type === 'retake' ? 'retake' : 'mock';
        setHtml(
            '#resume-session',
            `<div><span>Your ${kind} is unfinished.</span><button class="button button-outline" data-go="mock">Continue ${kind}</button></div>`,
        );
        return;
    }

    if (!state.openSession || !session) return setHtml('#resume-session', '');
    const labels = {
        quiz: 'quiz',
        words: 'word test',
        math: 'math practice',
        sort: 'sorting practice',
        drill: 'drill',
    };
    const label = labels[session.kind] ?? 'session';
    setHtml(
        '#resume-session',
        `<div><span>Your ${label} is unfinished.</span><button class="button button-outline" data-go="session">Continue ${label}</button></div>`,
    );
}

function markMenu(name) {
    for (const button of findAll('nav [data-go]')) {
        button.setAttribute('aria-current', button.dataset.go === name ? 'page' : 'false');
    }
    const current = find('nav [aria-current=page]');
    if (!current || window.innerWidth >= NARROW_SCREEN) return;
    const menu = current.parentNode;
    menu.scrollLeft = current.offsetLeft - menu.offsetLeft - 40;
}

function canShow({ page, argument }) {
    return pages[page].canShow?.(argument) ?? true;
}

/* ---------- The browser's address and history ---------- */

const readAddress = () => location.hash.slice(1);

/** Adds a step to the browser's history. */
function pushAddress(address) {
    location.hash = address;
    currentAddress = address;
}

/** Changes the current step in the browser's history without adding one. */
function replaceAddress(address) {
    location.replace('#' + address);
    currentAddress = address;
}

function updateAddress(address, isLeavingLivePage) {
    if (address === currentAddress) return;

    if (isGoingBack) {
        // The browser is still moving. Remember where to go once it's done.
        addressAfterGoingBack = address;
        currentAddress = address;
    } else if (isLeavingLivePage && address === addressBeforeLivePage) {
        // Returning to where the session started: step back rather than adding another step.
        currentAddress = address;
        addressBeforeLivePage = null;
        isGoingBack = true;
        history.back();
    } else if (isLeavingLivePage) {
        replaceAddress(address);
    } else {
        if (LIVE_PAGES.includes(findRoute(address).page)) addressBeforeLivePage = currentAddress;
        pushAddress(address);
    }
}

function finishGoingBack(address) {
    const nextAddress = addressAfterGoingBack;
    isGoingBack = false;
    addressAfterGoingBack = null;
    if (nextAddress && nextAddress !== address) pushAddress(nextAddress);
}

/** Runs when the address changes, which is what Back and Forward do. */
function handleAddressChange() {
    const address = readAddress() || 'home';
    if (isGoingBack) {
        finishGoingBack(address);
        return;
    }
    if (address === currentAddress) return;

    const decision = pages[currentPage].onBrowserLeave?.(address) ?? 'leave';
    if (decision === 'handled') return;
    if (decision === 'stay') {
        currentAddress = address;
        updateAddress(getAddress(currentPage), false);
        return;
    }

    scrollPositions[currentAddress] = window.scrollY;
    const route = findRoute(address);
    if (!route || !canShow(route)) {
        replaceAddress('home');
        showPage('home');
        return;
    }
    currentAddress = address;
    showPage(route.page, route.argument);
    window.scrollTo(0, scrollPositions[address] ?? 0);
}
