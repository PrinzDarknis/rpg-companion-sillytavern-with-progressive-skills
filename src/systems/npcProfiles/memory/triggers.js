/**
 * NPC Profiles memories — which NPCs need a memory after the tracker update of turn `turn` (spec §10):
 *   (a) marked `left` in this turn → segment up to this turn;
 *   (b) absent `absentAfterTurns` turns without a mark → segment up to the last present turn (also the retry of a
 *       failed (a), since the segment stays open);
 *   (c) present `maxSegmentTurns` turns since the uncovered segment start → intermediate memory up to this turn.
 * Only NPCs with an open segment are considered; a stored memory closes (or restarts) the segment, so a refresh of
 * the same swipe does not trigger twice.
 */
import { MEMORY_REASONS } from './constants.js';
import { countTurns, segmentFirstTurn } from './turns.js';

/**
 * @param {{ chat: object[], turn: number, state: object, analysis: object|null, config: object }} input
 *   state: derived state including the turn's payload; config: normalized profiles configuration
 * @returns {{ npcId: string, reason: string, fromTurn: number, toTurn: number }[]}
 */
export function findMemoryTriggers({ chat, turn, state, analysis, config }) {
    const memory = config?.memory;
    if (!memory?.enabled || !state) return [];
    const left = new Set(Array.isArray(analysis?.left) ? analysis.left : []);
    const present = new Set(state.presentIds ?? []);
    const triggers = [];
    for (const profile of state.profiles ?? []) {
        const fromTurn = segmentFirstTurn(profile);
        if (fromTurn === null) continue;
        let trigger = null;
        if (left.has(profile.id)) {
            trigger = { reason: MEMORY_REASONS.LEFT, toTurn: turn };
        } else if (!present.has(profile.id)) {
            if (countTurns(chat, profile.lastSeenTurn + 1, turn) >= memory.absentAfterTurns) {
                trigger = { reason: MEMORY_REASONS.ABSENT, toTurn: profile.lastSeenTurn };
            }
        } else if (countTurns(chat, fromTurn, turn) >= memory.maxSegmentTurns) {
            trigger = { reason: MEMORY_REASONS.SEGMENT, toTurn: turn };
        }
        if (trigger && fromTurn <= trigger.toTurn) triggers.push({ npcId: profile.id, reason: trigger.reason, fromTurn, toTurn: trigger.toTurn });
    }
    return triggers;
}
