/**
 * Helpers for anything random.
 */

/** Returns a shuffled copy of a list. */
export function shuffle(list) {
    const shuffled = list.slice();
    for (let last = shuffled.length - 1; last > 0; last--) {
        const other = Math.floor(Math.random() * (last + 1));
        [shuffled[last], shuffled[other]] = [shuffled[other], shuffled[last]];
    }
    return shuffled;
}

/** Picks one item from a list. */
export function pickOne(list) {
    return list[Math.floor(Math.random() * list.length)];
}

/** Picks a number from min to max, counting in steps. randomStep(10, 50, 10) gives 10, 20, 30, 40 or 50. */
export function randomStep(min, max, step = 1) {
    return min + step * Math.floor(Math.random() * ((max - min) / step + 1));
}

/** Returns true some of the time. chance(0.25) is true about one time in four. */
export function chance(probability) {
    return Math.random() < probability;
}

/** Picks one item from a list, where getWeight(item) says how likely each one is. */
export function pickWeighted(list, getWeight) {
    const weights = list.map(getWeight);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let remaining = Math.random() * total;

    for (let index = 0; index < list.length; index++) {
        remaining -= weights[index];
        if (remaining <= 0) return list[index];
    }
    return list[list.length - 1];
}

/** Sorts items from the smallest value to the largest, with ties in random order. */
export function sortWithRandomTies(list, getValue) {
    return list.slice().sort((a, b) => getValue(a) - getValue(b) || Math.random() - 0.5);
}
