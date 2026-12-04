/**
 * NPC Profiles — persistence adapter (per chat message swipe, deltas only; no host imports).
 */
export { STORE_KEY, PAYLOAD_VERSION, ACTION_TYPES, ACTION_NO_TARGET, ACTION_INVALID, MEMORY_TARGET_GONE } from './constants.js';
export {
    getSelectedSwipeId, isAssistantMessage, isNpcPayload, createEmptyPayload, getNpcPayload, setNpcPayload,
} from './swipe-payload.js';
export { applyAnalysis, applyPresence } from './apply-analysis.js';
export { applyLocationVisit } from './apply-location.js';
export { applyMemory } from './apply-memory.js';
export { applyUserAction } from './apply-action.js';
export { applyPayload } from './apply-payload.js';
export { deriveNpcState, resolveNpcStateAt, getCurrentNpcState, clearNpcStateCache } from './derive-state.js';
export { saveNpcTurn } from './save-turn.js';
export { appendNpcMemory, swipeSendDate } from './append-memory.js';
export { findActionTarget, saveNpcUserAction } from './user-actions.js';
