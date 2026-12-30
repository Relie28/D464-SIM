import { WORD_BANK, WORD_LEVEL_NAMES } from '../config.js';
import { terms } from '../data.js';
import { escapeHtml, find, html, setHtml } from '../helpers/index.js';
import { refreshPage, registerActions } from '../navigation/index.js';
import { startWordTest } from '../sessions/index.js';
import { WORD_CATEGORIES, getLevel, wordFilter } from '../state/index.js';
import { chip, levelPips, termList } from '../components/index.js';

registerActions({
    startWordTest,
    chooseWordCategory: ({ category }) => {
        wordFilter.category = category;
        refreshPage();
    },
    toggleOnlyPreAssessment: () => {
        wordFilter.onlyPreAssessment = !wordFilter.onlyPreAssessment;
        refreshPage();
    },
});

export const wordBankPage = {
    render: () => html`
        <h1 class="page-title">Word bank</h1>
        <p class="lead">
            ${terms.length} terms in plain English, each with an everyday example. “Start here” holds the
            ${terms.filter((term) => term.startHere).length} that matter most for the test and an entry-level
            job. Terms marked “Pre-assessment” were on yours. Nobody outside WGU can say exactly which will
            show up.
        </p>
        ${wordLevelCard(getLevel(WORD_BANK.id))}
        <div class="row">
            ${Object.entries(WORD_CATEGORIES).map(([category, name]) =>
                chip(
                    name,
                    category === wordFilter.category,
                    `data-act="chooseWordCategory" data-category="${category}"`,
                ),
            )}
            ${chip(
                'On my pre-assessment',
                wordFilter.onlyPreAssessment,
                'data-act="toggleOnlyPreAssessment"',
            )}
            <input
                class="search-box"
                id="term-search"
                type="search"
                placeholder="Search"
                aria-label="Search terms"
                value="${escapeHtml(wordFilter.search)}"
            />
        </div>
        <div id="term-list">${termList()}</div>
    `,

    onShow: () => {
        find('#term-search').addEventListener('input', (event) => {
            wordFilter.search = event.target.value;
            setHtml('#term-list', termList());
        });
    },
};

function wordLevelCard(level) {
    return html`
        <div class="card word-level-card">
            <div>
                <b>Level ${level}: ${WORD_LEVEL_NAMES[level].toLowerCase()}</b>
                ${levelPips(level, WORD_BANK.color)}
                <small>
                    Clue, definition, real-life example, lookalikes, then typing it from memory. Tests use the
                    list you pick below.
                </small>
            </div>
            <div class="row">
                <button class="button" data-act="startWordTest">Test me on 15</button>
                <button class="button button-outline" data-act="startWordRound">Word bank round</button>
            </div>
        </div>
    `;
}
