/**
 * NPC Profiles window — the locations an NPC was met at (spec §12): locations whose `npcIds` contain its id, most
 * recently seen first.
 */

/**
 * @param {object} state - Derived NPC state
 * @param {string} npcId
 * @returns {string[]} Location names
 */
export function locationsOfNpc(state, npcId) {
    return (state?.locations ?? [])
        .filter(location => location.npcIds.includes(npcId))
        .map((location, index) => ({ location, index }))
        .sort((a, b) => (b.location.lastSeenTurn - a.location.lastSeenTurn) || (a.index - b.index))
        .map(entry => entry.location.name);
}
