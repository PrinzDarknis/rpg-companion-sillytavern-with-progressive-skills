/**
 * NPC Profiles — storing a user action (NPC window, inline edits).
 *
 * An action belongs to the latest assistant message (its selected swipe), because that swipe holds the state the UI
 * shows. It is appended to the swipe's `actions`, so it survives a later recomputation of the same swipe.
 */
import { allocateNpcId } from '../model/index.js';
import { applyUserAction } from './apply-action.js';
import { ACTION_INVALID, ACTION_NO_TARGET, ACTION_TYPES } from './constants.js';
import { getCurrentNpcState } from './derive-state.js';
import { createEmptyPayload, getNpcPayload, getSelectedSwipeId, isAssistantMessage, setNpcPayload } from './swipe-payload.js';

/** @returns {number} Index of the latest assistant message, or -1 when the chat has none. */
export function findActionTarget(chat) {
    const messages = Array.isArray(chat) ? chat : [];
    for (let i = messages.length - 1; i >= 0; i--) {
        if (isAssistantMessage(messages[i])) return i;
    }
    return -1;
}

/**
 * Checks the action against the current state and stores it. `create` gets its id here. The caller saves the chat.
 * @param {object[]} chat
 * @param {object} config - Normalized profiles configuration
 * @param {object} action - See ACTION_TYPES
 * @returns {{ ok: true, changed: boolean, state: object, action: object } | { ok: false, code: string }}
 */
export function saveNpcUserAction(chat, config, action) {
    if (!config?.enabled) return { ok: false, code: ACTION_INVALID };
    const target = findActionTarget(chat);
    if (target === -1) return { ok: false, code: ACTION_NO_TARGET };

    const current = getCurrentNpcState(chat);
    const stored = action?.type === ACTION_TYPES.CREATE ? { ...action, id: allocateNpcId(current).id } : { ...action };
    const checked = applyUserAction(current, stored, target);
    if (!checked.changed) return { ok: false, code: ACTION_INVALID };

    const message = chat[target];
    const swipeId = getSelectedSwipeId(message);
    const payload = getNpcPayload(message, swipeId) ?? createEmptyPayload();
    setNpcPayload(message, swipeId, { ...payload, actions: [...(payload.actions ?? []), stored] });
    return { ok: true, changed: true, state: getCurrentNpcState(chat), action: stored };
}
