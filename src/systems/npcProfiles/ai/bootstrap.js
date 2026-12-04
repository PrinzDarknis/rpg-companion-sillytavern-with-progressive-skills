/**
 * NPC Profiles — starting profiles in a chat that has Present Characters data but no NPC profile data yet (feature
 * enabled in an existing chat, spec §13): the previous message's `characters` seed the profiles (same mapping as a
 * model response), then the current response is mapped against the seeded state. Both go into one analysis.
 */
import { applyAnalysis } from '../store/index.js';
import { mapCharactersToAnalysis } from './response-mapper.js';

/**
 * @param {unknown} previousCharacters - Parsed `characters` array of the previous assistant message
 * @param {object} emptyState - Derived state (no profiles)
 * @param {object} schema
 * @param {number} turn - Index of the current message
 * @returns {{ seed: object, state: object }} seed: analysis creating the profiles (no presence — the response
 *   decides who is present); state: seeded state the response is mapped against
 */
export function seedFromCharacters(previousCharacters, emptyState, schema, turn) {
    const { analysis } = mapCharactersToAnalysis(previousCharacters, emptyState, schema);
    const seed = { created: analysis.created, renamed: [], updates: analysis.updates, present: [], left: [] };
    return { seed, state: applyAnalysis(emptyState, seed, turn) };
}

/** One analysis: the seed's profiles first, then the response. */
export function combineWithSeed(seed, analysis) {
    return {
        created: [...seed.created, ...analysis.created],
        renamed: analysis.renamed,
        updates: [...seed.updates, ...analysis.updates],
        present: analysis.present,
        left: analysis.left,
    };
}
