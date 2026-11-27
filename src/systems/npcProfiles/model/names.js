/**
 * NPC Profiles — name matching (spec §6.3): case-insensitive, trimmed, inner whitespace collapsed; no fuzzy
 * matching. Used to re-identify absent NPCs (name + former names) and locations.
 */

/** @param {unknown} name @returns {string} Comparable form ('' for non-strings) */
export function normalizeName(name) {
    if (typeof name !== 'string') return '';
    return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}

/** True when both names are non-empty and equal after normalisation. */
export function namesEqual(a, b) {
    const left = normalizeName(a);
    return left !== '' && left === normalizeName(b);
}

/** True when `name` matches the entry's `name` or one of its `formerNames`. */
export function matchesName(entry, name) {
    if (!entry) return false;
    if (namesEqual(entry.name, name)) return true;
    return Array.isArray(entry.formerNames) && entry.formerNames.some(former => namesEqual(former, name));
}

/**
 * Finds the profile for a name (current or former). Several matches → the most recently seen wins
 * (`lastSeenTurn`, then the later one in the list).
 * @param {object[]} profiles
 * @param {string} name
 * @returns {object|null}
 */
export function findProfileByName(profiles, name) {
    return findMostRecent(profiles, name);
}

/** Same rule for locations of the register. */
export function findLocationByName(locations, name) {
    return findMostRecent(locations, name);
}

function findMostRecent(entries, name) {
    if (!Array.isArray(entries) || normalizeName(name) === '') return null;
    let best = null;
    for (const entry of entries) {
        if (!matchesName(entry, name)) continue;
        if (!best || (entry.lastSeenTurn ?? -1) >= (best.lastSeenTurn ?? -1)) best = entry;
    }
    return best;
}
