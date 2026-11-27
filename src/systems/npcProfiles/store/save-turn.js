/**
 * NPC Profiles — storing the tracker-update result (`analysis`) of one turn on a swipe.
 *
 * Memories and user actions already stored on the swipe are kept (e.g. a tracker refresh of the same swipe), so
 * they are not lost when the turn is recomputed. The caller saves the chat afterwards (saveChatDebounced).
 */
import { applyPayload } from './apply-payload.js';
import { deriveNpcState } from './derive-state.js';
import { createEmptyPayload, getNpcPayload, getSelectedSwipeId, setNpcPayload } from './swipe-payload.js';

/**
 * @param {object[]} chat
 * @param {number} messageIndex - Assistant message of this turn
 * @param {object} config - Normalized profiles configuration (`trackerConfig.presentCharacters.profiles`)
 * @param {object|null} analysis - See swipe-payload.js
 * @param {number} [swipeId] - Defaults to the selected swipe
 * @returns {{ payload: object, state: object }|null} null when the feature is disabled or the message cannot carry
 *   data — nothing is written then
 */
export function saveNpcTurn(chat, messageIndex, config, analysis, swipeId) {
    const message = chat?.[messageIndex];
    if (!config?.enabled || !message) return null;
    const targetSwipeId = swipeId ?? getSelectedSwipeId(message);
    const stored = getNpcPayload(message, targetSwipeId) ?? createEmptyPayload();
    const payload = { ...stored, analysis: analysis ? structuredClone(analysis) : null };
    if (!setNpcPayload(message, targetSwipeId, payload)) return null;
    const state = applyPayload(deriveNpcState(chat, messageIndex), payload, messageIndex);
    return { payload, state };
}
