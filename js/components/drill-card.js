import { html } from '../helpers/index.js';
import { getDrillStatus, getRetakeToDrill } from '../sessions/index.js';
import { scoreRow } from './score-row.js';

/** The label for the button that starts or continues a test's drill. */
export function getDrillLabel(test) {
    const { total, cleared } = getDrillStatus(test);
    return test.drillProgress ? `Continue the drill, ${total - cleared} left` : `Drill the ${total} I missed`;
}

/** The drill section on a test's results page. */
export function drillCard(test, homeButton) {
    const { total, cleared, percent } = getDrillStatus(test);
    if (!total) return html`<div class="row">${homeButton}</div>`;

    const { drillResult } = test;
    const firstTry = drillResult ? `, ${drillResult.rightFirstTry} on the first try` : '';
    return html`
        <h2>Drill for this test</h2>
        ${scoreRow({
            name: getDrillState(test),
            detail: `${cleared} of ${total} misses cleared${firstTry}`,
            percent,
            color: drillResult ? 'var(--good)' : 'var(--accent)',
        })}
        ${
            drillResult
                ? html`${lockedNote(test)}<div class="row">${homeButton}</div>`
                : startButton(test, homeButton)
        }
    `;
}

function getDrillState(test) {
    if (test.drillResult) return 'Complete and locked';
    return test.drillProgress ? 'In progress' : 'Not started';
}

function lockedNote(test) {
    const nextTest = test.type === 'retake' ? 'retake' : 'mock';
    return html`<p class="lead">To drill new misses, take a new ${nextTest}.</p>`;
}

function startButton(test, homeButton) {
    const locksNextRetake = getRetakeToDrill() === test;
    return html`
        ${locksNextRetake && html`<p class="lead">Your next retake unlocks when this reaches 100%.</p>`}
        <div class="row">
            <button class="button" data-act="startTestDrill" data-id="${test.id}">${getDrillLabel(test)}</button>
            ${homeButton}
        </div>
    `;
}
