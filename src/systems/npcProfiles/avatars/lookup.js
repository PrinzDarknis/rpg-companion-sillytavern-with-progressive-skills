/**
 * NPC Profiles — avatar lookup (spec §11): profile avatar (id-bound) → `npcAvatars[name]` (global, by name). The
 * host adapter continues with the SillyTavern character and the fallback image.
 */
import { matchesName, namesEqual } from '../model/index.js';

/**
 * Profile shown under `name`: a profile whose current name matches wins over one with a matching former name; several
 * matches → the most recently seen (then the later one in the list).
 * @param {object[]} profiles
 * @param {string} name
 * @returns {object|null}
 */
export function findProfileForName(profiles, name) {
    const list = Array.isArray(profiles) ? profiles : [];
    return mostRecent(list.filter(p => namesEqual(p.name, name)))
        ?? mostRecent(list.filter(p => matchesName(p, name)));
}

/**
 * @param {object|null} state - Derived NPC state
 * @param {string} name
 * @returns {string|null} The avatar of the profile shown under `name`
 */
export function profileAvatarFor(state, name) {
    const avatar = findProfileForName(state?.profiles, name)?.avatar;
    return isAvatarRef(avatar) ? avatar : null;
}

/**
 * Lookup up to the global name mapping.
 * @param {object|null} state - Derived NPC state (null → name mapping only)
 * @param {object|null|undefined} npcAvatars - `extensionSettings.npcAvatars`
 * @param {string} name
 * @returns {string|null}
 */
export function lookupNpcAvatar(state, npcAvatars, name) {
    return profileAvatarFor(state, name) ?? nameAvatar(npcAvatars, name);
}

/** @returns {string|null} `npcAvatars[name]` (exact key, as the baseline) */
export function nameAvatar(npcAvatars, name) {
    const avatar = npcAvatars && typeof name === 'string' ? npcAvatars[name] : null;
    return isAvatarRef(avatar) ? avatar : null;
}

/** @returns {boolean} A non-empty string reference (path, URL or data URI). */
export function isAvatarRef(value) {
    return typeof value === 'string' && value.trim() !== '';
}

function mostRecent(profiles) {
    let best = null;
    for (const profile of profiles) {
        if (!best || (profile.lastSeenTurn ?? -1) >= (best.lastSeenTurn ?? -1)) best = profile;
    }
    return best;
}
