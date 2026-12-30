import { PASSING_SCORE } from '../config.js';
import { codeWordByNumber, codeWordsIn, competencies, preAssessmentByNumber } from '../data.js';
import { html, percentOf } from '../helpers/index.js';
import { state } from '../state/index.js';

const RECENT_ANSWERS = 30;
const LOW_SCORE = 70;

/** Compares your WGU attempts with recent practice and your last mock. */
export function competencyTable() {
    return html`
        <div class="table-scroll">
            <table>
                <thead>
                    <tr>
                        <th>Competency</th>
                        <th>Weight</th>
                        <th>Attempt 1</th>
                        <th>Attempt 2</th>
                        <th>Recent practice</th>
                        <th>Last mock</th>
                    </tr>
                </thead>
                <tbody>
                    ${competencies.map(competencyRow)}
                </tbody>
            </table>
        </div>
    `;
}

function competencyRow({ id, name, color, weight, wguResults }) {
    return html`
        <tr>
            <th scope="row"><i class="dot" style="background: ${color}"></i>${name}</th>
            <td>${weight}%</td>
            ${scoreCell(getWguPercent(id, 'attempt1'), wguResults[0])}
            ${scoreCell(getWguPercent(id, 'attempt2'), wguResults[1])}
            ${scoreCell(getPracticePercent(id))}
            ${scoreCell(getLastTestPercent(id))}
        </tr>
    `;
}

function scoreCell(percent, note) {
    if (percent === null) return html`<td>–</td>`;
    const color = percent >= PASSING_SCORE ? 'good-text' : percent < LOW_SCORE && 'bad-text';
    return html`<td class="${color}">${percent}%${note && html`<small>${note}</small>`}</td>`;
}

function getWguPercent(competencyId, attempt) {
    const entries = codeWordsIn(competencyId).map(({ number }) => preAssessmentByNumber[number]);
    const correct = entries.filter((entry) => entry[attempt] === entry.correctIndex).length;
    return percentOf(correct, entries.length);
}

/** Only first tries count here, so repeating a drill question can't raise it. */
function getPracticePercent(competencyId) {
    const answers = state.answers
        .filter(
            ({ codeWord, source, isRepeat }) =>
                codeWord &&
                codeWordByNumber[codeWord].competency === competencyId &&
                source !== 'retake' &&
                !isRepeat,
        )
        .slice(-RECENT_ANSWERS);
    return answers.length
        ? percentOf(answers.filter((answer) => answer.isCorrect).length, answers.length)
        : null;
}

function getLastTestPercent(competencyId) {
    const lastTest = state.tests.filter((test) => test.byCompetency).at(-1);
    if (!lastTest) return null;
    const { correct, total } = lastTest.byCompetency[competencyId];
    return percentOf(correct, total);
}
