/**
 * NPC Profiles window — the location register view model (spec §12, §14): most recently seen first, with the NPCs met
 * there and merge candidates.
 */
import { matchesName } from '../model/index.js';

/**
 * @param {object} state - Derived NPC state
 * @returns {{ name, formerNames, npcs: {id, name}[], firstSeenTurn, lastSeenTurn, current: boolean, others: string[] }[]}
 */
export function buildLocationList(state) {
    const locations = state?.locations ?? [];
    const names = new Map((state?.profiles ?? []).map(p => [p.id, p.name]));
    return locations
        .map((location, index) => ({ location, index }))
        .sort((a, b) => (b.location.lastSeenTurn - a.location.lastSeenTurn) || (a.index - b.index))
        .map(({ location }) => ({
            name: location.name,
            formerNames: [...location.formerNames],
            npcs: location.npcIds.filter(id => names.has(id)).map(id => ({ id, name: names.get(id) })),
            firstSeenTurn: location.firstSeenTurn,
            lastSeenTurn: location.lastSeenTurn,
            current: Boolean(state.scene) && matchesName(location, state.scene.location),
            others: locations.filter(other => other !== location).map(other => other.name).sort((a, b) => a.localeCompare(b)),
        }));
}
