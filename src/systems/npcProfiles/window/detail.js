/**
 * NPC Profiles window — detail view model of one NPC (spec §14): all tracked fields (incl. the ones hidden in the
 * panel), stats, relationship, memories, locations, merge candidates. Values stored under ids the preset no longer
 * tracks are listed as well (still editable), so nothing stored is invisible.
 */
import { segmentFirstTurn } from '../memory/index.js';
import { findProfileById } from '../model/index.js';
import { locationsOfNpc } from './npc-locations.js';

/**
 * @param {object} state - Derived NPC state
 * @param {string} npcId
 * @param {object} schema - See buildNpcSchema
 * @returns {object|null} null for an unknown id
 */
export function buildNpcDetail(state, npcId, schema) {
    const profile = findProfileById(state, npcId);
    if (!profile) return null;

    const fields = schema.trackedFields.map(field => ({
        id: field.id, name: field.name, value: profile.fields[field.id] ?? '', visible: field.visible, tracked: true,
    }));
    for (const [id, value] of Object.entries(profile.fields)) {
        if (!fields.some(field => field.id === id)) fields.push({ id, name: id, value, visible: false, tracked: false });
    }

    const stats = schema.statDefs.map(def => ({ id: def.id, name: def.name, value: profile.stats[def.id] ?? null, tracked: true }));
    for (const [id, value] of Object.entries(profile.stats)) {
        if (!stats.some(stat => stat.id === id)) stats.push({ id, name: id, value, tracked: false });
    }

    const relationship = profile.relationship ?? '';
    const options = schema.relationshipsEnabled ? schema.relationshipOptions.filter(o => typeof o === 'string' && o !== '') : [];
    return {
        id: profile.id,
        name: profile.name,
        formerNames: [...profile.formerNames],
        emoji: profile.emoji ?? '',
        avatar: profile.avatar,
        present: (state.presentIds ?? []).includes(profile.id),
        lastSeenTurn: profile.lastSeenTurn,
        fields,
        stats,
        relationship: {
            enabled: schema.relationshipsEnabled || relationship !== '',
            value: relationship,
            options: relationship !== '' && !options.includes(relationship) ? [...options, relationship] : options,
        },
        memories: profile.memories.map((memory, index) => ({ index, ...memory })),
        canCreateMemory: segmentFirstTurn(profile) !== null,
        locations: locationsOfNpc(state, profile.id),
        mergeCandidates: state.profiles
            .filter(other => other.id !== profile.id)
            .map(other => ({ id: other.id, name: other.name }))
            .sort((a, b) => a.name.localeCompare(b.name)),
    };
}
