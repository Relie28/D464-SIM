import { CONFIDENCE, CONFIDENCE_LABELS } from '../config.js';
import { codeWordByNumber } from '../data.js';
import { escapeHtml, html, percentOf } from '../helpers/index.js';
import { state } from '../state/index.js';
import { statGrid } from './stat-grid.js';
import { topicButton } from './topic-button.js';

/** Compares how sure you were with how often you were right. Only first tries count. */
export function confidenceReport() {
    const firstTries = state.answers.filter((answer) => !answer.isRepeat);
    const { strongTopics, blindSpots } = sortTopics(firstTries);
    return html`
        ${statGrid(getConfidenceStats(firstTries))}
        <div class="two-columns">
            <div>
                <h2>Very confident</h2>
                ${
                    strongTopics.length
                        ? strongTopics.map(strongTopicLine)
                        : html`<p class="lead">Nothing yet. A concept lands here when you get it right twice in a row and say “certain.”</p>`
                }
            </div>
            <div>
                <h2>Blind spots</h2>
                ${
                    blindSpots.length
                        ? blindSpots.map((number) => topicButton(number, 'Certain, but wrong last time'))
                        : html`<p class="lead">None. A concept lands here when you’re certain and wrong.</p>`
                }
            </div>
        </div>
    `;
}

function strongTopicLine(number) {
    return html`<p class="list-line good-text">${escapeHtml(codeWordByNumber[number].answer)}</p>`;
}

function getConfidenceStats(answers) {
    return [CONFIDENCE.GUESS, CONFIDENCE.FAIRLY_SURE, CONFIDENCE.CERTAIN].map((confidence) => {
        const matching = answers.filter((answer) => answer.confidence === confidence);
        const correct = matching.filter((answer) => answer.isCorrect).length;
        return {
            value: matching.length ? `${percentOf(correct, matching.length)}%` : '–',
            label: `right when you said “${CONFIDENCE_LABELS[confidence].toLowerCase()}” (${matching.length})`,
        };
    });
}

/**
 * strongTopics: certain and right on the last two answers.
 * blindSpots: certain and wrong on the last answer.
 */
function sortTopics(answers) {
    const answersByTopic = {};
    for (const answer of answers) {
        if (answer.codeWord) (answersByTopic[answer.codeWord] ??= []).push(answer);
    }
    const isCertain = (answer) => answer.confidence === CONFIDENCE.CERTAIN;
    const topics = Object.entries(answersByTopic);

    const strongTopics = topics.filter(([, list]) => {
        const lastTwo = list.slice(-2);
        return lastTwo.length === 2 && lastTwo.every((answer) => answer.isCorrect && isCertain(answer));
    });
    const blindSpots = topics.filter(([, list]) => !list.at(-1).isCorrect && isCertain(list.at(-1)));

    const toNumbers = (entries) => entries.map(([number]) => number);
    return { strongTopics: toNumbers(strongTopics), blindSpots: toNumbers(blindSpots) };
}
