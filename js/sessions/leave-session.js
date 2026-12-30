/**
 * Leaving a session before it's finished. Nothing answered in it counts.
 * A test's drill is the exception: it's paused, and its cleared questions are kept.
 */
import { findRoute, goTo } from '../navigation/index.js';
import { discardOpenSession } from '../state/index.js';
import { session } from './current-session.js';

const PAGE_AFTER_LEAVING = { words: 'must', math: 'math', sort: 'sort' };

/** Pausing a drill or leaving before the first answer loses nothing, so there's no need to ask. */
export function shouldAskBeforeLeaving() {
    return !session.testId && session.results.length > 0;
}

export function leaveSession() {
    const { addressToOpen, testId, kind } = session;
    discardOpenSession();

    const route = addressToOpen && findRoute(addressToOpen);
    if (route) goTo(route.page, route.argument);
    else if (testId) goTo('testResult', testId);
    else goTo(PAGE_AFTER_LEAVING[kind] ?? 'home');
}
