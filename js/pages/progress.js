import { find, html, setHtml } from '../helpers/index.js';
import { goTo, refreshPage, registerActions } from '../navigation/index.js';
import {
    createEmptyState,
    downloadBackup,
    getBackupText,
    loadBackup,
    replaceState,
    saveState,
    state,
} from '../state/index.js';
import {
    competencyTable,
    confidenceReport,
    confirmBox,
    questionComparison,
    testChart,
} from '../components/index.js';

const comparisonView = { filter: 'all', order: 'number' };

registerActions({
    filterQuestions: ({ filter }) => {
        comparisonView.filter = filter;
        refreshPage();
    },
    orderQuestions: ({ order }) => {
        comparisonView.order = order;
        refreshPage();
    },
    saveBackup,
    copyBackup,
    askToErase: () => setHtml('#backup-message', eraseQuestion()),
    cancelErase: () => setHtml('#backup-message', ''),
    eraseHistory: () => {
        replaceState(createEmptyState());
        saveState();
        goTo('home');
    },
});

export const progressPage = {
    render: () => html`
        <h1 class="page-title">Progress</h1>

        <h2>Full tests</h2>
        <p class="lead">${getChartHint()}</p>
        ${testChart()}

        <h2>By competency</h2>
        ${competencyTable()}

        <h2>Are you as sure as you should be?</h2>
        ${confidenceReport()}

        <h2>Accuracy on each of your 72 questions</h2>
        ${questionComparison(comparisonView)}

        <h2>Backup</h2>
        <p class="lead">
            Progress is saved only in this browser. Save a backup file before switching devices or clearing
            browser data.
        </p>
        <div class="row">
            <button class="button" data-act="saveBackup">Save backup</button>
            <label class="button button-outline">
                Load backup
                <input type="file" id="backup-file" accept="application/json,.json" hidden />
            </label>
            <button class="button button-outline danger" data-act="askToErase">Erase practice history</button>
        </div>
        <div id="backup-message" aria-live="polite"></div>
    `,

    onShow: () => find('#backup-file').addEventListener('change', openBackupFile),
};

function getChartHint() {
    const hasFullTest = state.tests.some((test) => test.type === 'retake' || test.type === 'mock');
    return hasFullTest
        ? 'Click a retake or mock bar to review it and drill what you missed.'
        : 'Finish a retake or a fresh mock, then click its bar to review it and drill what you missed.';
}

async function openBackupFile(event) {
    const [file] = event.target.files;
    if (!file) return;
    const wasLoaded = await loadBackup(file);
    if (wasLoaded) {
        refreshPage();
        setHtml('#backup-message', html`<p class="note">Backup loaded.</p>`);
    } else {
        setHtml(
            '#backup-message',
            html`<p class="note warning">That file isn’t a backup from this app. Nothing was changed.</p>`,
        );
    }
}

/** A page shown inside another page can't download files, so it shows the text to copy instead. */
function saveBackup() {
    const isEmbedded = window.self !== window.top;
    if (!isEmbedded) {
        downloadBackup();
        return;
    }
    setHtml(
        '#backup-message',
        html`
            <div class="card">
                <p>
                    This page can’t save files here. Copy this text into a file that ends in <b>.json</b>, and
                    Load backup will accept it.
                </p>
                <textarea id="backup-text" class="typed-answer" readonly aria-label="Backup text"></textarea>
                <div class="row"><button class="button" data-act="copyBackup">Copy backup</button></div>
            </div>
        `,
    );
    find('#backup-text').value = getBackupText();
}

async function copyBackup(_, button) {
    const box = find('#backup-text');
    try {
        await navigator.clipboard.writeText(box.value);
        button.textContent = 'Copied';
    } catch {
        box.select();
        button.textContent = 'Press Ctrl+C or ⌘C';
    }
}

function eraseQuestion() {
    return confirmBox({
        title: 'Erase all practice history?',
        text: 'Your two WGU attempts stay. This can’t be undone.',
        yes: { label: 'Erase it', action: 'eraseHistory' },
        no: { label: 'Keep it', action: 'cancelErase' },
    });
}
