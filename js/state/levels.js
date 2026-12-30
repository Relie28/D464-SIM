/**
 * Levels go up when you do well and down when you struggle:
 *   - two right in a row moves you up
 *   - two wrong in a row moves you down
 *   - certain and wrong moves you down right away
 *   - a correct guess never moves you up
 */
import { ANSWERS_TO_CHANGE_LEVEL, CONFIDENCE, HIGHEST_LEVEL, LOWEST_LEVEL } from '../config.js';
import { state } from './store.js';

export function getLevel(areaId) {
    return state.levels[areaId].level;
}

/** Updates a level after one answer. Returns 1, 0 or -1 for up, no change or down. */
export function updateLevel(areaId, isCorrect, confidence) {
    const progress = state.levels[areaId];
    const levelBefore = progress.level;

    if (isCorrect && confidence > CONFIDENCE.GUESS) countRightAnswer(progress);
    if (!isCorrect) countWrongAnswer(progress, confidence);

    return progress.level - levelBefore;
}

function countRightAnswer(progress) {
    progress.wrongInARow = 0;
    progress.rightInARow += 1;
    if (progress.rightInARow < ANSWERS_TO_CHANGE_LEVEL) return;
    progress.rightInARow = 0;
    progress.level = Math.min(HIGHEST_LEVEL, progress.level + 1);
}

function countWrongAnswer(progress, confidence) {
    progress.rightInARow = 0;
    progress.wrongInARow += confidence === CONFIDENCE.CERTAIN ? ANSWERS_TO_CHANGE_LEVEL : 1;
    if (progress.wrongInARow < ANSWERS_TO_CHANGE_LEVEL) return;
    progress.wrongInARow = 0;
    progress.level = Math.max(LOWEST_LEVEL, progress.level - 1);
}

/** Moves a level directly, for the word bank round. Returns how far it moved. */
export function moveLevel(areaId, change) {
    const progress = state.levels[areaId];
    const levelBefore = progress.level;
    progress.level = Math.min(HIGHEST_LEVEL, Math.max(LOWEST_LEVEL, levelBefore + change));
    progress.rightInARow = 0;
    progress.wrongInARow = 0;
    return progress.level - levelBefore;
}
