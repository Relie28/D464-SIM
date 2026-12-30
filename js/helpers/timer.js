/**
 * The one countdown the app can have running. Opening any page stops it.
 */
let timerId = null;

/** Runs a function once a second. */
export function startTimer(onTick) {
    stopTimer();
    timerId = setInterval(onTick, 1000);
}

export function stopTimer() {
    clearInterval(timerId);
    timerId = null;
}
