/**
 * NPC Profiles — storing a memory on the message/swipe whose tracker update triggered it (spec §13), also when the
 * user has swiped or continued meanwhile. The target is identified by message index + swipe id + the swipe's
 * `send_date` (SillyTavern copies the selected swipe's date to `message.send_date` on every swipe, so the swipe's own
 * date in `swipe_info` is compared); if it no longer exists (deleted, chat changed) nothing is stored.
 */
import { MEMORY_TARGET_GONE } from './constants.js';
import { createEmptyPayload, getNpcPayload, getSelectedSwipeId, isAssistantMessage, setNpcPayload } from './swipe-payload.js';

/**
 * @param {object[]} chat
 * @param {{ messageIndex: number, swipeId: number, sendDate?: string }} target
 * @param {{ npcId, mode: 'new'|'merge', text, timeFrom, timeTo, fromTurn, toTurn }} memory
 * @returns {{ ok: true } | { ok: false, code: string }}
 */
export function appendNpcMemory(chat, target, memory) {
    const message = chat?.[target?.messageIndex];
    const swipeCount = Array.isArray(message?.swipes) ? message.swipes.length : 1;
    if (!isAssistantMessage(message)
        || (target.sendDate !== undefined && swipeSendDate(message, target.swipeId) !== target.sendDate)
        || !Number.isInteger(target.swipeId) || target.swipeId < 0 || target.swipeId >= swipeCount) {
        return { ok: false, code: MEMORY_TARGET_GONE };
    }
    const stored = getNpcPayload(message, target.swipeId) ?? createEmptyPayload();
    const payload = { ...stored, memories: [...(stored.memories ?? []), { ...memory }] };
    setNpcPayload(message, target.swipeId, payload);
    return { ok: true };
}

/**
 * Date identifying a swipe: its `swipe_info` date, else (no swipe info) the message date of the selected swipe.
 * @returns {string|undefined}
 */
export function swipeSendDate(message, swipeId) {
    const own = message?.swipe_info?.[swipeId]?.send_date;
    if (own !== undefined && own !== null) return own;
    return swipeId === getSelectedSwipeId(message) ? message?.send_date : undefined;
}
