/**
 * Converts progress saved by the old single-file app, which used short names,
 * into the names used now. Old backup files go through here too.
 *
 * Nothing else in the app depends on the old names. Once you no longer have
 * any old saves or backups, this file can be deleted.
 */
const KINDS = { K: 'keyword', U: 'understanding' };
const SOURCES = { replay: 'retake', fresh: 'mock', kw: 'words', bank: 'wordRound' };
const TEST_TYPES = { orig: 'retake', fresh: 'mock', kw: 'words' };

export function convertVersion1(old) {
    return {
        version: 2,
        answers: old.log.map(convertAnswer),
        tests: old.sess.map(convertTest),
        lastSeen: old.seen ?? {},
        levels: convertLevels(old.lv ?? {}),
        activeMock: old.active ? convertActiveMock(old.active) : null,
        openSession: old.snap ? convertOpenSession(old.snap) : null,
        clockOn: old.timers !== false,
    };
}

function convertAnswer(old) {
    return {
        time: old.t,
        sessionId: old.sid,
        questionId: old.id,
        codeWord: old.c || undefined,
        termId: old.tm || undefined,
        mathId: old.mt || undefined,
        kind: KINDS[old.k],
        level: old.l,
        isCorrect: Boolean(old.ok),
        confidence: old.cf,
        milliseconds: old.ms,
        source: SOURCES[old.src] ?? old.src,
        isRepeat: old.rep ? true : undefined,
        isCold: Boolean(old.cold),
    };
}

function convertLevels(old) {
    const levels = {};
    for (const [key, value] of Object.entries(old)) {
        const areaId = key === 'KW' ? 'wordBank' : key;
        levels[areaId] = { level: value.l, rightInARow: value.up, wrongInARow: value.dn };
    }
    return levels;
}

function convertOpenSession(old) {
    return { id: old.sid, levels: convertLevels(old.lv), lastSeen: old.seen };
}

function convertTest(old) {
    const test = {
        id: old.id,
        time: old.t,
        type: TEST_TYPES[old.type] ?? old.type,
        correct: old.ok,
        total: old.tot,
    };
    if (!old.a) return test;

    return {
        ...test,
        secondsUsed: old.used,
        ranOutOfTime: Boolean(old.out),
        answers: mapValues(old.a, convertTestAnswer),
        byCompetency: mapValues(old.comp, ([correct, total]) => ({ correct, total })),
    };
}

function convertTestAnswer(old) {
    return {
        isCorrect: Boolean(old.ok),
        confidence: old.cf,
        milliseconds: old.ms,
        isNew: Boolean(old.un),
        picked: old.p,
        question: old.q,
        correctAnswer: old.k,
        explanation: old.e,
        termIds: old.tl,
        options: old.os,
        correctIndex: old.ks,
        whyWrong: old.ix ? putInOrder(old.w, old.ix) : undefined,
    };
}

function convertActiveMock(old) {
    return {
        type: TEST_TYPES[old.type],
        questions: old.items.map(convertQuestion),
        answers: old.ans.map((answer) => answer && { selected: answer.s, confidence: answer.cf }),
        flagged: old.flag,
        index: old.i,
        secondsLeft: old.left,
        milliseconds: old.ms,
    };
}

function convertQuestion(old) {
    return {
        id: old.id,
        codeWord: old.c || undefined,
        kind: KINDS[old.k],
        level: old.l,
        question: old.q,
        options: old.o,
        correctIndex: old.a,
        whyWrong: putInOrder(old.w, old.ix),
        explanation: old.e,
        termIds: old.tl,
        isGenerated: Boolean(old.gen),
        isNew: Boolean(old.un),
    };
}

/** The old app stored notes in their original order plus a list saying how they were shuffled. */
function putInOrder(notes, order) {
    return order.map((originalIndex) => notes?.[originalIndex] ?? '');
}

function mapValues(object, convert) {
    return Object.fromEntries(Object.entries(object).map(([key, value]) => [key, convert(value)]));
}
