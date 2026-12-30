/**
 * Loads the study content from the JSON files in /data and offers quick lookups.
 *
 * To add content, edit the JSON files. See data/README.md for what each field means.
 * To add a new JSON file, add its name to the lists below.
 */
import { WORD_BANK } from './config.js';

const COMPETENCY_FILES = [
    'operations-processes',
    'management-systems',
    'supply-chain',
    'ethics-and-sustainability',
    'improving-efficiency',
];

const MATH_FILES = [
    'cost',
    'forecasting',
    'capacity-and-flow',
    'inventory',
    'delivery-and-money',
    'quality',
    'projects-and-environment',
];

const SORT_FILES = [
    'what-kind-of-process-is-it',
    'how-is-the-order-filled',
    'what-kind-of-inventory-is-it',
    'which-waste-is-it',
    'which-way-should-it-ship',
    'which-cost-of-quality-is-it',
    'what-kind-of-risk-is-it',
    'whose-emissions-are-they',
    'push-or-pull',
    'which-scor-function-is-it',
    'forecast-it-or-calculate-it',
];

/** Reads one JSON file. The built page carries the files inside it, so it checks there first. */
async function loadJson(path) {
    const bundledFiles = globalThis.OPS_SIM_DATA;
    if (bundledFiles) return bundledFiles[path];

    const response = await fetch(`data/${path}.json`);
    if (!response.ok) throw new Error(`Could not load data/${path}.json`);
    return response.json();
}

/** Loads every file in a folder and joins their lists into one. */
async function loadFolder(folder, files) {
    const lists = await Promise.all(files.map((file) => loadJson(`${folder}/${file}`)));
    return lists.flat();
}

export const competencies = await loadJson('competencies');
export const terms = await loadFolder('terms', COMPETENCY_FILES);
export const codeWords = await loadFolder('code-words', COMPETENCY_FILES);
export const preAssessment = await loadFolder('pre-assessment', COMPETENCY_FILES);
export const practiceQuestions = await loadFolder('practice-questions', COMPETENCY_FILES);
export const mathSkills = await loadFolder('math-skills', MATH_FILES);
export const sortSets = await loadFolder('sort-examples', SORT_FILES);

/** Turns a list into an object, so an item can be found by its id or number. */
function indexBy(list, key) {
    return Object.fromEntries(list.map((item) => [item[key], item]));
}

export const termById = indexBy(terms, 'id');
export const codeWordByNumber = indexBy(codeWords, 'number');
export const preAssessmentByNumber = indexBy(preAssessment, 'number');
export const mathSkillById = indexBy(mathSkills, 'id');
export const practiceQuestionByText = indexBy(practiceQuestions, 'question');

export const competencyIds = competencies.map((competency) => competency.id);

/** Everything that has its own level: the five competencies plus the word bank. */
export const skillAreas = indexBy([...competencies, WORD_BANK], 'id');

/** The code words that belong to one competency. */
export function codeWordsIn(competencyId) {
    return codeWords.filter((codeWord) => codeWord.competency === competencyId);
}
