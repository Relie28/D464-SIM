import { mathSkillById, mathSkills } from '../data.js';
import { escapeHtml, html } from '../helpers/index.js';
import { goTo, registerActions } from '../navigation/index.js';
import { startMathPractice } from '../sessions/index.js';
import { mathAccuracy } from '../state/index.js';
import { choiceCard, getAccuracyColor, stepList } from '../components/index.js';

registerActions({
    openSkill: ({ id }) => goTo('math', id),
    practiceSkill: ({ id }) => startMathPractice(mathSkillById[id]),
    practiceMixedMath: () => startMathPractice(),
});

/** Shows the list of skills, or one skill when it gets an id. */
export const mathLabPage = {
    render: (id) => (id ? skillLesson(mathSkillById[id]) : skillList()),
    canShow: (id) => !id || id in mathSkillById,
};

function skillList() {
    const groups = [...new Set(mathSkills.map((skill) => skill.group))];
    return html`
        <h1 class="page-title">Math lab</h1>
        <p class="lead">
            Pick a calculation to see what it means, how to spot it, the steps and a worked example. Then
            practice with new numbers for as long as you like. When you miss, it tells you which mistake you
            made.
        </p>
        <div class="row">
            <button class="button" data-act="practiceMixedMath">Mixed practice, 10 problems</button>
        </div>
        ${groups.map(
            (group) => html`
                <h2>${group}</h2>
                <div class="choice-grid">
                    ${mathSkills.filter((skill) => skill.group === group).map(skillCard)}
                </div>
            `,
        )}
        <p class="note">
            Practice here builds your accuracy but doesn’t count toward Ready, since you know which formula is
            coming.
        </p>
    `;
}

function skillCard({ id, name, formula }) {
    return choiceCard({ action: 'openSkill', id, name, detail: formula, accuracy: mathAccuracy(id) });
}

function skillLesson(skill) {
    const { id, name, meaning, formula, whenToUse, steps, example, commonMistake } = skill;
    return html`
        <button class="text-link" data-go="math">← All calculations</button>
        <h1 class="page-title">${escapeHtml(name)}</h1>
        <p class="lead">${escapeHtml(meaning)}</p>
        <div class="card formula-card">
            <small>Formula</small>
            <p class="formula">${escapeHtml(formula)}</p>
            <small>You’ll know it’s this one when you see</small>
            <p>${escapeHtml(whenToUse)}</p>
        </div>
        <div class="two-columns">
            <div>
                <h2>How to do it</h2>
                ${stepList(steps)}
            </div>
            <div>
                <h2>Worked example</h2>
                <p>${escapeHtml(example.question)}</p>
                ${stepList(example.steps)}
                <p class="worked-answer">= ${escapeHtml(example.answer)}</p>
            </div>
        </div>
        <p class="note warning"><b>Common mistake:</b> ${escapeHtml(commonMistake)}</p>
        <div class="row">
            <button class="button button-large" data-act="practiceSkill" data-id="${id}">
                Practice 6 problems
            </button>
            ${skillScore(mathAccuracy(id))}
        </div>
    `;
}

function skillScore({ correct, total, percent }) {
    if (!total) return '';
    return html`
        <span>
            Your accuracy: <b style="color: ${getAccuracyColor(percent)}">${percent}%</b>
            (${correct} of ${total})
        </span>
    `;
}
