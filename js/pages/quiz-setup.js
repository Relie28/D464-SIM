import { QUIZ_LENGTHS } from '../config.js';
import { codeWordsIn, competencies, competencyIds, preAssessmentByNumber } from '../data.js';
import { find, html } from '../helpers/index.js';
import { refreshPage, registerActions } from '../navigation/index.js';
import { startQuiz } from '../sessions/index.js';
import { getLevel, saveState, state } from '../state/index.js';
import { chip, levelPips } from '../components/index.js';

/** What's chosen on this page. It's kept while the app is open. */
const choices = { length: QUIZ_LENGTHS[0], isTough: false, competencies: [...competencyIds] };

registerActions({
    chooseQuizLength: ({ length }) => {
        choices.length = Number(length);
        refreshPage();
    },
    chooseDifficulty: ({ tough }) => {
        choices.isTough = tough === 'true';
        refreshPage();
    },
    toggleCompetency: ({ id }) => {
        toggleCompetency(id);
        refreshPage();
    },
    startQuiz: () => {
        state.clockOn = find('#clock-switch').checked;
        saveState();
        startQuiz(choices);
    },
});

/** At least one competency always stays on. */
function toggleCompetency(id) {
    const isOn = choices.competencies.includes(id);
    if (!isOn) choices.competencies.push(id);
    else if (choices.competencies.length > 1) {
        choices.competencies = choices.competencies.filter((other) => other !== id);
    }
}

export const quizSetupPage = {
    render: () => html`
        <h1 class="page-title">Short quiz</h1>
        <p class="lead">
            Questions come mostly from concepts you miss. Two in every five are a pair: find the definition,
            then use it.
        </p>

        <h2>Length</h2>
        <div class="row">
            ${QUIZ_LENGTHS.map((length) =>
                chip(
                    `${length} questions`,
                    length === choices.length,
                    `data-act="chooseQuizLength" data-length="${length}"`,
                ),
            )}
        </div>

        <h2>Difficulty</h2>
        <div class="row">
            ${chip('Adaptive: moves with me', !choices.isTough, 'data-act="chooseDifficulty" data-tough="false"')}
            ${chip('Tough only: levels 4 and 5', choices.isTough, 'data-act="chooseDifficulty" data-tough="true"')}
        </div>

        <h2>Competencies</h2>
        <div class="competency-list">${competencies.map(competencyOption)}</div>

        <label class="switch">
            <input type="checkbox" id="clock-switch" ${state.clockOn && 'checked'} />
            Clock on for levels 3 to 5
        </label>
        <button class="button button-large" data-act="startQuiz">Start quiz</button>

        <div class="rules">
            <h2>How levels move</h2>
            <ul>
                <li>Two right in a row moves you up.</li>
                <li>Two wrong in a row moves you down.</li>
                <li>Certain and wrong moves you down right away.</li>
                <li>A correct guess never moves you up.</li>
            </ul>
        </div>
    `,
};

function competencyOption({ id, name, color, weight }) {
    const entries = codeWordsIn(id).map(({ number }) => preAssessmentByNumber[number]);
    const missed = entries.filter((entry) => entry.attempt2 !== entry.correctIndex).length;
    return html`
        <button
            class="competency-option"
            style="--competency-color: ${color}"
            aria-pressed="${choices.competencies.includes(id) ? 'true' : 'false'}"
            data-act="toggleCompetency"
            data-id="${id}"
        >
            <b>${name}</b>
            <small>
                ${weight}% of the assessment. You missed ${missed} of ${entries.length} on attempt 2.
            </small>
            ${levelPips(getLevel(id), color)}
        </button>
    `;
}
