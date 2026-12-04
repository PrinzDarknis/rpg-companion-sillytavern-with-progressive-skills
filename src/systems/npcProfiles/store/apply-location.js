/**
 * NPC Profiles — applying the location of a turn (`analysis.location`) to the register (spec §12): the reported name is
 * matched against the known locations (current and former names, §6.3) or added; every NPC met in this turn is added
 * to the location; `state.scene` tracks the current visit (arrival = a different location than the previous report).
 */
import { addNpcToLocation, createLocation, findLocationByName } from '../model/index.js';

/**
 * @param {object} state - State after the presence of this turn
 * @param {string} name - Reported location name (validated when the delta was created)
 * @param {string[]} npcIds - NPCs met in this turn (present and leaving)
 * @param {number} turn - Index of the message carrying the payload
 * @returns {object} New state (unchanged for an empty name)
 */
export function applyLocationVisit(state, name, npcIds, turn) {
    if (typeof name !== 'string' || name.trim() === '') return state;
    const locations = [...(state.locations ?? [])];
    const previous = state.scene ? findLocationByName(locations, state.scene.location) : null;
    let location = findLocationByName(locations, name);
    let index = locations.indexOf(location);
    if (!location) {
        location = createLocation(name, turn);
        index = locations.push(location) - 1;
    }
    const arrived = previous === null || previous !== location;
    let updated = { ...location, lastSeenTurn: Math.max(location.lastSeenTurn, turn) };
    for (const id of npcIds) updated = addNpcToLocation(updated, id, turn);
    locations[index] = updated;
    const scene = { location: updated.name, turn, turns: arrived ? 1 : state.scene.turns + 1 };
    return { ...state, locations, scene };
}
