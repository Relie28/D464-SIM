/**
 * Connects every page to its name. To add a page:
 *   1. create its file in this folder
 *   2. add it to the list below
 *   3. give it an address in navigation/routes.js
 */
import { registerPage } from '../navigation/index.js';
import './answer-actions.js';
import { codeWordsPage } from './code-words.js';
import { homePage } from './home.js';
import { mathLabPage } from './math-lab.js';
import { mockStartPage } from './mock-start.js';
import { mockPage } from './mock.js';
import { progressPage } from './progress.js';
import { quizSetupPage } from './quiz-setup.js';
import { sessionSummaryPage } from './session-summary.js';
import { sessionPage } from './session.js';
import { sortItPage } from './sort-it.js';
import { testResultPage } from './test-result.js';
import { wordBankPage } from './word-bank.js';
import { wordRoundPage } from './word-round.js';

const allPages = {
    home: homePage,
    setup: quizSetupPage,
    codes: codeWordsPage,
    must: wordBankPage,
    wordRound: wordRoundPage,
    math: mathLabPage,
    sort: sortItPage,
    progress: progressPage,
    session: sessionPage,
    summary: sessionSummaryPage,
    mockStart: mockStartPage,
    mock: mockPage,
    testResult: testResultPage,
};

export function registerPages() {
    for (const [name, page] of Object.entries(allPages)) registerPage(name, page);
}
