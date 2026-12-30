import { escapeHtml, find, html, setHtml } from '../helpers/index.js';
import { goTo, refreshPage, registerActions } from '../navigation/index.js';
import { startQuiz } from '../sessions/index.js';
import { chip, codeWordList } from '../components/index.js';

const codeWordView = { onlyMissed: true, search: '', openNumber: null };

registerActions({
    filterCodeWords: ({ missed }) => {
        codeWordView.onlyMissed = missed === 'true';
        refreshPage();
    },
    openCodeWord: ({ number }) => {
        codeWordView.openNumber = Number(number);
        codeWordView.search = '';
        goTo('codes');
    },
    quizOneTopic: ({ number }) => startQuiz({ length: 5, onlyCodeWords: [Number(number)] }),
});

export const codeWordsPage = {
    render: () => html`
        <h1 class="page-title">Code words</h1>
        <p class="lead">
            The clue in the question, the answer it points to, why, and the trap. Clues point the way, but no
            keyword is right every time, so learn the why.
        </p>
        <div class="row">
            ${chip('Ones I missed', codeWordView.onlyMissed, 'data-act="filterCodeWords" data-missed="true"')}
            ${chip('All 72', !codeWordView.onlyMissed, 'data-act="filterCodeWords" data-missed="false"')}
            <input
                class="search-box"
                id="code-word-search"
                type="search"
                placeholder="Search"
                aria-label="Search code words"
                value="${escapeHtml(codeWordView.search)}"
            />
        </div>
        <div id="code-word-list">${codeWordList(codeWordView)}</div>
    `,

    onShow: () => {
        find('#code-word-search').addEventListener('input', (event) => {
            codeWordView.search = event.target.value;
            setHtml('#code-word-list', codeWordList(codeWordView));
        });
        if (codeWordView.openNumber) {
            find(`#code-word-${codeWordView.openNumber}`)?.scrollIntoView({ block: 'center' });
            codeWordView.openNumber = null;
        }
    },
};
