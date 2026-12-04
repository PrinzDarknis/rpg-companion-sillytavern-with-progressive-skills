/**
 * NPC Profiles — user actions from the host UI (NPC window, panel edits): stored on the selected swipe of the latest
 * assistant message (spec §13) and the chat saved. Never throws.
 */
import { chat, saveChatDebounced } from '../../../../../../../../script.js';
import { ACTION_INVALID, findActionTarget, getCurrentNpcState, saveNpcUserAction } from '../store/index.js';
import { getProfilesConfig, isNpcProfilesActive } from './active.js';

/** @returns {object} Current NPC state of the chat (treat as read-only). */
export function getNpcWindowState() {
    return getCurrentNpcState(Array.isArray(chat) ? chat : []);
}

/** @returns {boolean} True while an assistant message can carry user actions. */
export function canStoreNpcActions() {
    return isNpcProfilesActive() && findActionTarget(chat) !== -1;
}

/**
 * Stores the actions in order (stops at the first failure) and saves the chat once.
 * @param {object[]} actions - See ACTION_TYPES
 * @returns {{ ok: boolean, code?: string, stored: object[] }} stored: the actions as stored (`create` with its id)
 */
export function saveNpcActions(actions) {
    const stored = [];
    if (!isNpcProfilesActive()) return { ok: false, code: ACTION_INVALID, stored };
    let failure = null;
    for (const action of actions ?? []) {
        let result;
        try {
            result = saveNpcUserAction(chat, getProfilesConfig(), action);
        } catch (error) {
            console.error('[RPG Companion] NPC profiles: storing a user action failed', error);
            result = { ok: false, code: ACTION_INVALID };
        }
        if (!result.ok) {
            failure = result.code;
            break;
        }
        stored.push(result.action);
    }
    if (stored.length > 0) saveChatDebounced();
    return failure ? { ok: false, code: failure, stored } : { ok: true, stored };
}
