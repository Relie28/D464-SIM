/**
 * A word bank round: match five definitions to terms, with three decoys.
 */
import { competencies, termById, terms } from '../data.js';
import { escapeHtml, html, pickWeighted, shuffle, sortWithRandomTies } from '../helpers/index.js';
import { currentPage, goTo, refreshPage, registerActions } from '../navigation/index.js';
import { getChosenTerms, getLevel, moveLevel, recordAnswer, saveState, state } from '../state/index.js';
import { levelChange } from '../components/index.js';

const ROWS = 5;
const TERMS_IN_BANK = 8;
const FEWEST_TERMS_TO_PLAY = 12;
const GOOD_SCORE = 4;
const LOW_SCORE_IN_ROUND = 2;

/** From this level on, rows show the clue instead of the definition. */
const CLUE_LEVEL = 4;

let round = null;

registerActions({
    startWordRound: () => {
        startRound();
        if (currentPage === 'wordRound') refreshPage();
        else goTo('wordRound');
        window.scrollTo(0, 0);
    },
    placeTerm: ({ id }) => {
        round.answers[round.currentRow] = id;
        const nextEmptyRow = round.answers.indexOf(null);
        if (nextEmptyRow !== -1) round.currentRow = nextEmptyRow;
        refreshPage();
    },
    clearRow: ({ index }) => {
        round.answers[index] = null;
        round.currentRow = Number(index);
        refreshPage();
    },
    checkRound: () => {
        checkRound();
        refreshPage();
    },
});

export const wordRoundPage = {
    canShow: () => round !== null,

    render: () => {
        const { competency, showsClues, number, bank, rows, answers, isChecked } = round;
        return html`
            <div class="question-details">
                <span style="color: ${competency.color}">${competency.name}</span>
                <span class="question-level">Round ${number}</span>
            </div>
            <h1 class="page-title">Word bank</h1>
            <p class="lead">
                Match each ${showsClues ? 'clue' : 'definition'} to a term. Three terms are decoys. All five
                right moves your keyword level up, and two or fewer moves it down.
            </p>
            <div class="bank-chips">
                ${bank.map((term) => bankChip(term, isChecked || answers.includes(term.id)))}
            </div>
            <ol class="bank-rows">${rows.map(bankRow)}</ol>
            ${isChecked ? roundScore() : roundButtons()}
        `;
    },
};

function bankChip(term, isUsed) {
    return html`
        <button
            class="chip"
            data-act="placeTerm"
            data-id="${term.id}"
            ${isUsed && 'disabled'}
        >${escapeHtml(term.name)}</button>
    `;
}

function bankRow(term, index) {
    const { answers, currentRow, showsClues, isChecked } = round;
    const answer = answers[index];
    const isRight = answer === term.id;
    const resultClass = isRight ? 'good' : 'bad';
    return html`
        <li class="${isChecked ? resultClass : index === currentRow && 'current'}">
            <p>${escapeHtml(showsClues ? term.clue : term.definition)}</p>
            <button data-act="clearRow" data-index="${index}" ${isChecked && 'disabled'}>
                ${answer ? escapeHtml(termById[answer].name) : 'Tap a term above'}
            </button>
            ${isChecked && !isRight && bankAnswer(term, showsClues)}
        </li>
    `;
}

function bankAnswer({ name, definition, clue }, showsClues) {
    const detail = showsClues ? `${definition}.` : `Clue: ${clue}.`;
    return html`<p class="bank-answer">Answer: <b>${escapeHtml(name)}</b>. ${escapeHtml(detail)}</p>`;
}

function roundButtons() {
    return html`
        <div class="row">
            <button
                class="button button-large"
                data-act="checkRound"
                ${round.answers.includes(null) && 'disabled'}
            >Check answers</button>
            <button class="button button-outline" data-go="must">Leave</button>
        </div>
    `;
}

function roundScore() {
    return html`
        <p class="verdict round-score ${round.score >= GOOD_SCORE && 'good-text'}">
            ${round.score} of ${ROWS}
            ${levelChange(round.levelChange, getLevel('wordBank'))}
        </p>
        <div class="row">
            <button class="button" data-act="startWordRound">Next round</button>
            <button class="button button-outline" data-go="must">Done</button>
        </div>
    `;
}

/* ---------- Playing a round ---------- */

function startRound() {
    const competency = pickWeighted(competencies, ({ weight }) => weight);
    const bank = pickBank(competency.id);
    round = {
        competency,
        rows: shuffle(pickRows(bank)),
        bank: shuffle(bank),
        answers: Array(ROWS).fill(null),
        currentRow: 0,
        showsClues: getLevel('wordBank') >= CLUE_LEVEL,
        isChecked: false,
        number: (round?.number ?? 0) + 1,
    };
}

/** Fills the bank from one or two groups of similar terms, so the choices are close. */
function pickBank(competencyId) {
    const isInCompetency = (term) => term.competency === competencyId;
    const chosen = getChosenTerms().filter(isInCompetency);
    const available = chosen.length >= FEWEST_TERMS_TO_PLAY ? chosen : terms.filter(isInCompetency);

    const bank = [];
    for (const group of shuffle([...new Set(available.map((term) => term.lookalikeGroup))])) {
        const similar = available.filter((term) => term.lookalikeGroup === group);
        bank.push(...shuffle(similar).slice(0, ROWS));
        if (bank.length >= TERMS_IN_BANK) break;
    }
    return bank.slice(0, TERMS_IN_BANK);
}

/** Terms you missed last time come first, then new ones, then ones you know. */
function pickRows(bank) {
    const lastResult = {};
    for (const { termId, isCorrect, isRepeat } of state.answers) {
        if (termId && !isRepeat) lastResult[termId] = isCorrect ? 1 : 0;
    }
    return sortWithRandomTies(bank, (term) => lastResult[term.id] ?? 0.5).slice(0, ROWS);
}

function checkRound() {
    round.isChecked = true;
    round.score = 0;
    round.rows.forEach((term, index) => {
        const isCorrect = round.answers[index] === term.id;
        if (isCorrect) round.score += 1;
        recordAnswer({
            question: { id: 'wb' + term.id, termId: term.id, kind: 'keyword', level: getLevel('wordBank') },
            isCorrect,
            confidence: 2,
            milliseconds: 0,
            source: 'wordRound',
        });
    });
    round.levelChange = moveLevel('wordBank', getLevelMove(round.score));
    saveState();
}

function getLevelMove(score) {
    if (score === ROWS) return 1;
    return score <= LOW_SCORE_IN_ROUND ? -1 : 0;
}
