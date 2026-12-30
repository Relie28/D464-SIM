/**
 * The address (the part after # in the browser) for each page.
 */
const ADDRESSES = {
    home: 'home',
    setup: 'quiz',
    codes: 'code-words',
    must: 'word-bank',
    wordRound: 'word-round',
    math: 'math',
    sort: 'sort',
    progress: 'progress',
    session: 'session',
    summary: 'summary',
    mock: 'mock',
};

/** Pages that need one more detail, such as #math-eoq, #before-retake or #result-1798600000000. */
const PREFIXES = { math: 'math', mockStart: 'before', testResult: 'result' };

export function getAddress(page, argument) {
    return argument === undefined ? ADDRESSES[page] : `${PREFIXES[page]}-${argument}`;
}

/** Returns { page, argument } for an address, or null if there's no such page. */
export function findRoute(address) {
    const page = Object.keys(ADDRESSES).find((name) => ADDRESSES[name] === address);
    if (page) return { page };

    const [prefix, ...rest] = address.split('-');
    const pageWithArgument = Object.keys(PREFIXES).find((name) => PREFIXES[name] === prefix);
    return pageWithArgument && rest.length ? { page: pageWithArgument, argument: rest.join('-') } : null;
}
