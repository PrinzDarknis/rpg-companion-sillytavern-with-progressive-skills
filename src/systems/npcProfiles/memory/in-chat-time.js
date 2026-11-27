/**
 * NPC Profiles memories — the in-chat time of a turn from its Info Box data (date + time widgets; free text, may be
 * empty). Accepts the stored JSON string or an object; the legacy text format yields ''.
 */

/**
 * @param {string|object|null} infoBox - Stored Info Box data of a message swipe
 * @returns {string} e.g. "Monday, March 3, 1205, 08:30" or ''
 */
export function readInChatTime(infoBox) {
    const data = parse(infoBox);
    if (!data) return '';
    const date = text(data.date?.value ?? data.date);
    const time = text(data.time?.end) || text(data.time?.start) || text(data.time?.value ?? data.time);
    return [date, time].filter(Boolean).join(', ');
}

function parse(value) {
    if (value && typeof value === 'object') return value;
    if (typeof value !== 'string' || !value.trim().startsWith('{')) return null;
    try {
        const parsed = JSON.parse(value);
        return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
        return null;
    }
}

function text(value) {
    return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

/** "from – to", "from" or '' (equal or empty parts collapsed). */
export function formatTimeRange(from, to) {
    return [...new Set([text(from), text(to)].filter(Boolean))].join(' – ');
}
