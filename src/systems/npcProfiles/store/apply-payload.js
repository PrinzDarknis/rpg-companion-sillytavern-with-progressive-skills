/**
 * NPC Profiles — applying one swipe payload to the state of the previous turn:
 *   state(swipe) = actions(memories(analysis(state(N-1))))
 * Recomputing with the same payload gives the same state (idempotent by construction).
 */
import { applyUserAction } from './apply-action.js';
import { applyAnalysis } from './apply-analysis.js';
import { applyMemory } from './apply-memory.js';

/**
 * @param {object} state - State before this turn
 * @param {object} payload - See swipe-payload.js
 * @param {number} turn - Index of the message carrying the payload
 * @returns {object} New state
 */
export function applyPayload(state, payload, turn) {
    let next = applyAnalysis(state, payload?.analysis ?? null, turn);
    for (const memory of payload?.memories ?? []) next = applyMemory(next, memory, turn);
    for (const action of payload?.actions ?? []) next = applyUserAction(next, action, turn).state;
    return next;
}
