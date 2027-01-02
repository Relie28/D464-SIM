/**
 * Helpers that turn numbers and dates into text.
 */

/** formatNumber(1234.56, 1) gives "1,234.6". */
export function formatNumber(value, decimals = 0) {
    return Number(value.toFixed(decimals)).toLocaleString('en-US');
}

/** formatMoney(2500) gives "$2,500". */
export function formatMoney(value) {
    return '$' + formatNumber(value);
}

/** formatPercent(0.85) gives "85%". */
export function formatPercent(share) {
    return formatNumber(share * 100) + '%';
}

/** formatPercentOneDecimal(0.8379) gives "83.8%". */
export function formatPercentOneDecimal(share) {
    return formatNumber(share * 100, 1) + '%';
}

/** percentOf(3, 4) gives 75. It gives 0 when there is no total. */
export function percentOf(part, total) {
    return total ? Math.round((part / total) * 100) : 0;
}

/** formatClock(75) gives "1:15"; formatClock(7260) gives "2:01:00". */
export function formatClock(seconds) {
    const rounded = Math.max(0, Math.ceil(seconds));
    const hours = Math.floor(rounded / 3600);
    const minutes = Math.floor((rounded % 3600) / 60);
    const secs = rounded % 60;
    if (hours) {
        return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${minutes}:${String(secs).padStart(2, '0')}`;
}

/** formatDate(timestamp) gives a short date such as "Dec 30". */
export function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function countWords(text) {
    return String(text).split(/\s+/).length;
}
