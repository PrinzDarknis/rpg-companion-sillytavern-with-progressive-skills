/**
 * NPC Profiles — the display array (`characterThoughts`) rebuilt from the profiles of the present NPCs after a
 * tracker update, in the baseline shape so the existing renderer, thought bubbles, encounters and expressions keep
 * working; additionally carries `id` and all tracked fields (the next tracker request sees them in <previous>).
 */
import { findProfileById } from '../model/index.js';

/**
 * @param {object} state - Derived state after this turn
 * @param {object} schema - See buildNpcSchema
 * @param {{ order?: string[], thoughtsById?: object }} [turn] - Order of the response and this turn's thoughts
 * @returns {object[]} characters
 */
export function rebuildCharacters(state, schema, { order = [], thoughtsById = {} } = {}) {
    const present = new Set(state.presentIds);
    const ids = [...order.filter(id => present.has(id)), ...state.presentIds.filter(id => !order.includes(id))];
    return ids.map(id => findProfileById(state, id)).filter(Boolean).map(profile => {
        const character = { id: profile.id, name: profile.name, emoji: profile.emoji };
        const details = {};
        for (const field of schema.trackedFields) {
            if (profile.fields[field.id] !== undefined) details[field.id] = profile.fields[field.id];
        }
        character.details = details;
        if (schema.relationshipsEnabled && profile.relationship) character.relationship = { status: profile.relationship };
        if (schema.statDefs.length > 0) {
            character.stats = schema.statDefs
                .filter(def => profile.stats[def.id] !== undefined)
                .map(def => ({ name: def.name, value: profile.stats[def.id] }));
        }
        if (schema.thoughtsEnabled && thoughtsById[profile.id] !== undefined) {
            character.thoughts = { content: thoughtsById[profile.id] };
        }
        return character;
    });
}
