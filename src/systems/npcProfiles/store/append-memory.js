/**
 * NPC Profiles — storing a memory on the message/swipe whose tracker update triggered it (spec §13), also when the
 * user has swiped or continued meanwhile. The target is identified by message index + `send_date` + swipe id; if it
 * no longer exists (deleted, chat changed) nothing is stored.
 */
import { MEMORY_TARGET_GONE } from './constants.js';
import { createEmptyPayload, getNpcPayload, isAssistantMessage, setNpcPayload } from './swipe-payload.js';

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
        || (target.sendDate !== undefined && message.send_date !== target.sendDate)
        || !Number.isInteger(target.swipeId) || target.swipeId < 0 || target.swipeId >= swipeCount) {
        return { ok: false, code: MEMORY_TARGET_GONE };
    }
    const stored = getNpcPayload(message, target.swipeId) ?? createEmptyPayload();
    const payload = { ...stored, memories: [...(stored.memories ?? []), { ...memory }] };
    setNpcPayload(message, target.swipeId, payload);
    return { ok: true };
}
