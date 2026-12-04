/**
 * NPC Profiles — one location of the register (spec §6.2, §12). All functions return new objects.
 *
 * Location = { name, formerNames: string[], npcIds: string[], firstSeenTurn, lastSeenTurn }
 */
import { namesEqual } from './names.js';

/** @returns {object} A new location seen at `turn` */
export function createLocation(name, turn) {
    return { name: String(name ?? '').trim(), formerNames: [], npcIds: [], firstSeenTurn: turn, lastSeenTurn: turn };
}

/** Adds an NPC (no duplicates) and marks the location as seen at `turn`. */
export function addNpcToLocation(location, npcId, turn) {
    const npcIds = location.npcIds.includes(npcId) ? location.npcIds : [...location.npcIds, npcId];
    return { ...location, npcIds, lastSeenTurn: Math.max(location.lastSeenTurn, turn) };
}

/** Removes an NPC (profile deleted). */
export function removeNpcFromLocation(location, npcId) {
    return location.npcIds.includes(npcId) ? { ...location, npcIds: location.npcIds.filter(id => id !== npcId) } : location;
}

/** Replaces an NPC id (profiles merged: source id → target id), without duplicates. */
export function replaceNpcInLocation(location, fromId, toId) {
    if (!location.npcIds.includes(fromId)) return location;
    const npcIds = [];
    for (const id of location.npcIds) {
        const mapped = id === fromId ? toId : id;
        if (!npcIds.includes(mapped)) npcIds.push(mapped);
    }
    return { ...location, npcIds };
}

/** Renames a location; the old name becomes a former name (same rules as profiles). */
export function renameLocation(location, newName) {
    const name = String(newName ?? '').trim();
    if (name === '' || name === location.name) return location;
    if (namesEqual(name, location.name)) return { ...location, name };
    const formerNames = [...location.formerNames, location.name].filter(
        (former, index, all) => !namesEqual(former, name) && all.findIndex(other => namesEqual(other, former)) === index,
    );
    return { ...location, name, formerNames };
}

/** Merges `source` into `target`: target keeps its name; names, NPCs and seen range are combined. */
export function mergeLocations(target, source) {
    const formerNames = [...target.formerNames, source.name, ...source.formerNames].filter(
        (former, index, all) => !namesEqual(former, target.name) && all.findIndex(other => namesEqual(other, former)) === index,
    );
    const npcIds = [...target.npcIds, ...source.npcIds.filter(id => !target.npcIds.includes(id))];
    return {
        ...target,
        formerNames,
        npcIds,
        firstSeenTurn: Math.min(target.firstSeenTurn, source.firstSeenTurn),
        lastSeenTurn: Math.max(target.lastSeenTurn, source.lastSeenTurn),
    };
}
