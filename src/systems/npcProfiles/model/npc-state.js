/**
 * NPC Profiles — the derived per-chat state (spec §6): all profiles and locations at one message/swipe.
 *
 * Shape: { schemaVersion, nextNpcNumber, profiles: Profile[], locations: Location[], presentIds: string[], scene }
 *   nextNpcNumber: number of the next id to hand out — ids are never reused within a chat, even after a delete.
 *   presentIds:    ids of the NPCs in the scene (in the order of the last tracker update).
 *   scene:         current location visit of the register (spec §12), or null before the first reported location:
 *                  { location: name, turn: last turn that reported it, turns: reported turns of this visit (1 = arrival) }
 * All functions return new objects; inputs are not mutated.
 */
import { NPC_ID_PREFIX, SCHEMA_VERSION } from './constants.js';

/** @returns {object} State of a chat without NPCs. */
export function createEmptyNpcState() {
    return { schemaVersion: SCHEMA_VERSION, nextNpcNumber: 1, profiles: [], locations: [], presentIds: [], scene: null };
}

/** @param {number} number @returns {string} `npc_<number>` */
export function formatNpcId(number) {
    return `${NPC_ID_PREFIX}${number}`;
}

/**
 * Hands out the next id.
 * @returns {{ id: string, state: object }} The id and the state with the counter advanced
 */
export function allocateNpcId(state) {
    const number = Number.isInteger(state?.nextNpcNumber) && state.nextNpcNumber > 0 ? state.nextNpcNumber : 1;
    return { id: formatNpcId(number), state: { ...state, nextNpcNumber: number + 1 } };
}

/** @returns {object|null} The profile with this id */
export function findProfileById(state, id) {
    return state?.profiles?.find(profile => profile.id === id) ?? null;
}

/**
 * Makes sure the counter is above an id that is already in use (ids come from stored deltas).
 * @returns {object} The state with `nextNpcNumber` raised if needed
 */
export function reserveNpcId(state, id) {
    const match = new RegExp(`^${NPC_ID_PREFIX}(\\d+)$`).exec(id ?? '');
    const number = match ? Number(match[1]) : 0;
    return number >= (state.nextNpcNumber ?? 1) ? { ...state, nextNpcNumber: number + 1 } : state;
}
