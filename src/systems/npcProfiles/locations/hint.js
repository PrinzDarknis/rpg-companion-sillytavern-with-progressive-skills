/**
 * NPC Profiles location register — the "may but need not appear" hint for the chat request (spec §12). It is due for
 * the reply that builds on a turn that reported an arrival at a location, or the `hintEveryTurns`-th reported turn
 * after it at the same location. It is derived from the state, so it is recomputed for every generation: the reply
 * (and its swipes) after that turn gets it, the next reply does not. No randomness — the chat model decides.
 */
import { findLocationByName } from '../model/index.js';
import { HINT_NPCS_MAX } from './constants.js';
import { npcShortLine } from './short-line.js';

/**
 * @param {object} state - State the generation builds on
 * @param {number} lastTurn - Index of the latest assistant message before the generated one (-1 if none)
 * @param {number} everyTurns - `locations.hintEveryTurns`
 * @returns {boolean}
 */
export function isLocationHintDue(state, lastTurn, everyTurns) {
    const scene = state?.scene;
    if (!scene || scene.turn !== lastTurn || !Number.isInteger(everyTurns) || everyTurns < 1) return false;
    return (scene.turns - 1) % everyTurns === 0;
}

/**
 * @returns {{ location: object, profiles: object[] }|null} The current location and its NPCs that are not present
 *   (most recently seen first, at most HINT_NPCS_MAX), or null when there is none
 */
export function locationHintCandidates(state, max = HINT_NPCS_MAX) {
    const location = state?.scene ? findLocationByName(state.locations, state.scene.location) : null;
    if (!location) return null;
    const present = new Set(state.presentIds ?? []);
    const profiles = location.npcIds
        .filter(id => !present.has(id))
        .map(id => state.profiles.find(p => p.id === id))
        .filter(Boolean)
        .sort((a, b) => (b.lastSeenTurn ?? -1) - (a.lastSeenTurn ?? -1))
        .slice(0, max);
    return profiles.length > 0 ? { location, profiles } : null;
}

/** @param {{ location: object, profiles: object[] }|null} candidates @returns {string} Hint text ('' for none) */
export function buildLocationHint(candidates) {
    if (!candidates) return '';
    let text = `Characters known at ${candidates.location.name} (not in the scene now; they may appear, but need not `
        + '— decide by what fits the scene):\n';
    for (const profile of candidates.profiles) {
        const line = npcShortLine(profile);
        text += line ? `- ${profile.name}: ${line}\n` : `- ${profile.name}\n`;
    }
    return text;
}
