/**
 * NPC Profiles — mapping the model's `characters` array onto profiles (spec §8) → an `analysis` delta for the store.
 *
 * 1. Identity: the id of an NPC that was present before this turn (i.e. listed in <previous>), not yet used in this
 *    response → that profile (a different name is a rename); otherwise name match (current or former names, also
 *    absent NPCs — a match by a former name does not rename back); otherwise a new profile with a new id.
 *    Hallucinated ids and ids of absent NPCs fall back to the name (measured: a model gave a returning NPC the id of
 *    another absent NPC, which renamed the wrong profile).
 * 2. Only values that differ from the profile are recorded (fields, stats, relationship, emoji).
 * 3. Present = matched entries without `left`; `left: true` closes the NPC's scene presence.
 * Thoughts are not part of the profile; they are returned per id for the rebuilt display array.
 */
import { allocateNpcId, findProfileById, findProfileByName, isNpcId, namesEqual } from '../model/index.js';
import { entryEmoji, entryFields, entryLeft, entryName, entryRelationship, entryStats, entryThoughts } from './read-entry.js';

/**
 * @param {unknown} characters - Parsed `characters` array from the model
 * @param {object} state - Derived NPC state before this turn (read-only)
 * @param {object} schema - See buildNpcSchema
 * @returns {{ analysis: object, order: string[], thoughtsById: object, rejected: string[] }}
 *   order: ids in the order of the response (present and leaving)
 */
export function mapCharactersToAnalysis(characters, state, schema) {
    const analysis = { created: [], renamed: [], updates: [], present: [], left: [] };
    const thoughtsById = {};
    const rejected = [];
    const order = [];
    const used = new Set();
    let ids = state;
    const profiles = [...state.profiles];
    const presentBefore = new Set(state.presentIds ?? []);

    for (const [index, entry] of (Array.isArray(characters) ? characters : []).entries()) {
        const name = entryName(entry);
        let profile = null;
        let byId = false;
        if (isNpcId(entry?.id) && presentBefore.has(entry.id) && !used.has(entry.id)) {
            profile = findProfileById({ profiles }, entry.id);
            byId = profile !== null;
        }
        if (!profile && name) {
            profile = findProfileByName(profiles.filter(p => !used.has(p.id)), name);
        }
        if (!profile && !name) {
            rejected.push(`characters[${index}]`);
            continue;
        }

        let id;
        if (profile) {
            id = profile.id;
            if (byId && name && !namesEqual(name, profile.name)) analysis.renamed.push({ id, name });
        } else {
            const allocated = allocateNpcId(ids);
            ids = allocated.state;
            id = allocated.id;
            const emoji = entryEmoji(entry) ?? '';
            analysis.created.push({ id, name, emoji });
            profile = { id, name, emoji, fields: {}, stats: {}, relationship: null };
            profiles.push(profile);
        }
        used.add(id);
        order.push(id);

        const update = diffUpdate(profile, entry, schema, rejected);
        if (update) analysis.updates.push({ id, ...update });
        const thoughts = entryThoughts(entry);
        if (thoughts !== null) thoughtsById[id] = thoughts;
        (entryLeft(entry) ? analysis.left : analysis.present).push(id);
    }
    return { analysis, order, thoughtsById, rejected };
}

function diffUpdate(profile, entry, schema, rejected) {
    const update = {};
    const { fields, rejected: badFields } = entryFields(entry, schema);
    const { stats, rejected: badStats } = entryStats(entry, schema);
    rejected.push(...badFields, ...badStats);

    const changedFields = Object.fromEntries(Object.entries(fields).filter(([id, v]) => profile.fields?.[id] !== v));
    if (Object.keys(changedFields).length > 0) update.fields = changedFields;
    const changedStats = Object.fromEntries(Object.entries(stats).filter(([id, v]) => profile.stats?.[id] !== v));
    if (Object.keys(changedStats).length > 0) update.stats = changedStats;
    if (schema.relationshipsEnabled) {
        const relationship = entryRelationship(entry);
        if (relationship !== null && relationship !== profile.relationship) update.relationship = relationship;
    }
    const emoji = entryEmoji(entry);
    if (emoji !== null && emoji !== profile.emoji) update.emoji = emoji;
    return Object.keys(update).length > 0 ? update : null;
}
