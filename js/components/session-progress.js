/**
 * The progress shown at the top of a session. It updates after every answer.
 */
import { escapeHtml, find, html, percentOf, setHtml } from '../helpers/index.js';
import { session } from '../sessions/index.js';
import { getAccuracyColor } from './accuracy.js';

/** One line such as "This quiz so far: 80% (4 of 5 answers right)". */
export function sessionPace() {
    const score = scoreSoFar();
    if (session.kind !== 'drill') return score && html`This quiz so far: ${score}`;

    const { name, index, total, testId, tries, question, isAnswered } = session;
    const percent = testId ? `, ${Math.floor((index / total) * 100)}%` : '';
    const isRepeat = !isAnswered && tries[question.drillKey];
    return html`
        Drilling ${escapeHtml(name)}: <b>${index} of ${total} cleared${percent}</b>${
            score && html`. So far: ${score}`
        }${isRepeat && '. You’re seeing this one again'}
    `;
}

function scoreSoFar() {
    const { answersGiven, answersRight } = session;
    if (!answersGiven) return '';
    const percent = percentOf(answersRight, answersGiven);
    return html`<b style="color: ${getAccuracyColor(percent)}">${percent}%</b> (${answersRight} of ${answersGiven} answers right)`;
}

/** Drills count what's left, because a miss adds a question back. Other sessions count up. */
export function sessionCount() {
    const { kind, queue, index, total, isAnswered } = session;
    if (kind !== 'drill') return `${index + 1}/${total}`;
    return `${queue.length + (isAnswered ? 0 : 1)} left`;
}

export function getSessionPercent() {
    const { kind, index, total, isAnswered } = session;
    const done = kind !== 'drill' && isAnswered ? index + 1 : index;
    return (done / total) * 100;
}

export function updateSessionProgress() {
    setHtml('#session-pace', sessionPace());
    setHtml('#session-count', sessionCount());
    find('#session-bar').style.width = getSessionPercent() + '%';
}
