/**
 * NPC Profiles location register — known location names for the tracker request (spec §8), so the model reuses the
 * exact name of a place it has been to instead of a variation.
 */
import { KNOWN_NAMES_MAX } from './constants.js';

/** @returns {string[]} Names of the known locations, most recently seen first (at most `max`). */
export function knownLocationNames(state, max = KNOWN_NAMES_MAX) {
    return [...(state?.locations ?? [])]
        .sort((a, b) => (b.lastSeenTurn ?? -1) - (a.lastSeenTurn ?? -1))
        .slice(0, max)
        .map(location => location.name);
}

/** @param {string[]} names @returns {string} Rules text for the tracker instructions ('' without known locations) */
export function buildLocationRules(names) {
    if (!Array.isArray(names) || names.length === 0) return '';
    return '\n\nLOCATION RULES:\n'
        + `- Known locations: ${names.map(name => JSON.stringify(name)).join(', ')}.\n`
        + '- If the scene is at one of these known places, write its exact known name in "location" (no variation). '
        + 'Use a new name only for a different place.';
}
