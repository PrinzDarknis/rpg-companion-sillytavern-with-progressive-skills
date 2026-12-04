/**
 * NPC Profiles window — the list of all NPCs of the chat (spec §14): present NPCs first (scene order), then by last
 * seen (most recent first), then by name.
 */
import { locationsOfNpc } from './npc-locations.js';

/**
 * @param {object} state - Derived NPC state
 * @returns {{ id, name, emoji, formerNames, present: boolean, lastSeenTurn, locations: string[], memoryCount }[]}
 */
export function buildNpcList(state) {
    const presentIds = state?.presentIds ?? [];
    const entries = (state?.profiles ?? []).map(profile => ({
        id: profile.id,
        name: profile.name,
        emoji: profile.emoji,
        formerNames: [...profile.formerNames],
        present: presentIds.includes(profile.id),
        lastSeenTurn: profile.lastSeenTurn,
        locations: locationsOfNpc(state, profile.id),
        memoryCount: profile.memories.length,
    }));
    return entries.sort((a, b) => {
        if (a.present !== b.present) return a.present ? -1 : 1;
        if (a.present) return presentIds.indexOf(a.id) - presentIds.indexOf(b.id);
        return (b.lastSeenTurn - a.lastSeenTurn) || a.name.localeCompare(b.name);
    });
}
