/**
 * NPC Profiles — applying stored memories (`payload.memories`) to a state.
 *
 * `new` appends a memory; `merge` replaces the NPC's last memory (time and turn range extended), as decided by the
 * memory request (spec §10). Afterwards the NPC's appearance segment is closed (absent NPC) or restarts at the
 * carrying turn (NPC still present: intermediate memory).
 */
import { mapProfile } from './apply-analysis.js';

/**
 * @param {object} state
 * @param {{ npcId, mode, text, timeFrom, timeTo, fromTurn, toTurn }} memory
 * @param {number} turn - Index of the message carrying the memory
 * @returns {object} New state
 */
export function applyMemory(state, memory, turn) {
    if (typeof memory?.text !== 'string' || memory.text.trim() === '') return state;
    const present = (state.presentIds ?? []).includes(memory.npcId);
    return mapProfile(state, memory.npcId, profile => {
        const entry = {
            text: memory.text.trim(),
            timeFrom: memory.timeFrom ?? '',
            timeTo: memory.timeTo ?? '',
            fromTurn: memory.fromTurn,
            toTurn: memory.toTurn,
        };
        const last = profile.memories.at(-1);
        const memories = memory.mode === 'merge' && last
            ? [...profile.memories.slice(0, -1), {
                ...entry,
                timeFrom: last.timeFrom || entry.timeFrom,
                fromTurn: Math.min(last.fromTurn, entry.fromTurn),
                toTurn: Math.max(last.toTurn, entry.toTurn),
            }]
            : [...profile.memories, entry];
        return { ...profile, memories, segmentStartTurn: present ? turn : null };
    });
}
