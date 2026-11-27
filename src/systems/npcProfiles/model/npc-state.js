/**
 * NPC Profiles — the derived per-chat state (spec §6): all profiles and locations at one message/swipe.
 *
 * Shape: { schemaVersion, nextNpcNumber, profiles: Profile[], locations: Location[] }
 *   nextNpcNumber: number of the next id to hand out — ids are never reused within a chat, even after a delete.
 * All functions return new objects; inputs are not mutated.
 */
import { NPC_ID_PREFIX, SCHEMA_VERSION } from './constants.js';

/** @returns {object} State of a chat without NPCs. */
export function createEmptyNpcState() {
    return { schemaVersion: SCHEMA_VERSION, nextNpcNumber: 1, profiles: [], locations: [] };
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
