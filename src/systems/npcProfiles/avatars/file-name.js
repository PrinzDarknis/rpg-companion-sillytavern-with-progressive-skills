/**
 * NPC Profiles — file name of an uploaded avatar (without extension; the server adds it).
 */
import { FILE_NAME_MAX } from './constants.js';

/**
 * @param {string} name - NPC name
 * @param {number} [now] - Timestamp that makes the name unique
 * @returns {string} e.g. `Mary_1764850000000`; only letters, digits, `_` and `-`
 */
export function avatarFileName(name, now = Date.now()) {
    const base = String(name ?? '')
        .normalize('NFKD')
        .replace(/[^\w-]+/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, FILE_NAME_MAX) || 'npc';
    return `${base}_${now}`;
}
