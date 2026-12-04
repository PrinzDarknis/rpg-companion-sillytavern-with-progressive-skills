/**
 * NPC Profiles location register — the location reported by a tracker update (Info Box `location` widget). The name
 * goes into the turn's delta (`analysis.location`); matching/adding happens on replay in the store.
 */
import { normalizeName } from '../model/index.js';
import { IGNORED_LOCATION_NAMES, LOCATION_NAME_MAX } from './constants.js';

/**
 * @param {string|object|null} infoBox - Info Box data of the tracker response (JSON string or object, locks removed)
 * @returns {string|null} Trimmed location name (inner whitespace collapsed), or null (no/legacy data, placeholder,
 *   too long)
 */
export function readLocationName(infoBox) {
    const data = parse(infoBox);
    const raw = data?.location?.value ?? data?.location;
    if (typeof raw !== 'string') return null;
    const name = raw.trim().replace(/\s+/g, ' ');
    if (name === '' || name.length > LOCATION_NAME_MAX) return null;
    return IGNORED_LOCATION_NAMES.includes(normalizeName(name)) ? null : name;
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
