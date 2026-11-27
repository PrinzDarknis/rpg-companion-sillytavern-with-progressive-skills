/**
 * NPC Profiles memories — counting turns. A turn is an assistant message (the messages carrying tracker updates).
 */
import { isAssistantMessage } from '../store/index.js';

/** Number of assistant messages with an index in [from, to]. */
export function countTurns(chat, from, to) {
    let count = 0;
    const last = Math.min(to, (chat?.length ?? 0) - 1);
    for (let i = Math.max(0, from); i <= last; i++) if (isAssistantMessage(chat[i])) count++;
    return count;
}

/**
 * First turn of the NPC's open appearance segment that is not covered by a memory yet: after an intermediate memory
 * the segment restarts at the memory's turn, which the memory already covers.
 * @returns {number|null} null when the segment is closed
 */
export function segmentFirstTurn(profile) {
    if (profile?.segmentStartTurn === null || profile?.segmentStartTurn === undefined) return null;
    const coveredTo = profile.memories?.at(-1)?.toTurn ?? -1;
    return coveredTo >= profile.segmentStartTurn ? coveredTo + 1 : profile.segmentStartTurn;
}
