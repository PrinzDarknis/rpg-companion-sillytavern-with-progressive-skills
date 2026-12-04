/**
 * NPC Profiles — reading and writing the per-swipe payload of a chat message (no host imports).
 *
 * Payload (deltas only — the state is derived, see derive-state.js):
 *   { v: PAYLOAD_VERSION,
 *     analysis: { created: [{id, name, emoji}], renamed: [{id, name}],
 *                 updates: [{id, fields?, stats?, relationship?, emoji?}],
 *                 present: [ids], left: [ids],
                 location?: "name" } | null,               // result of this turn's tracker update (location: register)
 *     memories: [ { npcId, mode: 'new'|'merge', text, timeFrom, timeTo, fromTurn, toTurn } ],
 *     actions:  [ user actions in order, see ACTION_TYPES ] }
 * Unknown keys are kept and ignored.
 *
 * Stored like the existing tracker data, keyed by swipe id and mirrored into both places:
 *   message.extra[STORE_KEY][swipeId] and message.swipe_info[swipeId].extra[STORE_KEY][swipeId]
 * Lookups use the swipe's own id only: after an overswipe SillyTavern copies the old swipe's `extra` into the new
 * swipe, so a payload under another key is never data of the current swipe.
 */
import { PAYLOAD_VERSION, STORE_KEY } from './constants.js';

/** @returns {number} The selected swipe id of a message. */
export function getSelectedSwipeId(message) {
    const swipeId = Number(message?.swipe_id ?? 0);
    return Number.isSafeInteger(swipeId) && swipeId >= 0 ? swipeId : 0;
}

/** @returns {boolean} True for messages that can carry tracker data (assistant messages). */
export function isAssistantMessage(message) {
    return isObject(message) && !message.is_user && !message.is_system;
}

/** Own restore check (independent of `hasTrackerPayload`). */
export function isNpcPayload(payload) {
    return isObject(payload) && payload.v === PAYLOAD_VERSION;
}

/** @returns {object} An empty payload. */
export function createEmptyPayload() {
    return { v: PAYLOAD_VERSION, analysis: null, memories: [], actions: [] };
}

/**
 * @param {object} message - Chat message
 * @param {number} [swipeId] - Defaults to the selected swipe
 * @returns {object|null} The payload stored for exactly this swipe, or null
 */
export function getNpcPayload(message, swipeId = getSelectedSwipeId(message)) {
    if (!isAssistantMessage(message)) return null;
    const sources = [message.extra?.[STORE_KEY], message.swipe_info?.[swipeId]?.extra?.[STORE_KEY]];
    for (const store of sources) {
        const payload = isObject(store) ? store[String(swipeId)] : null;
        if (isNpcPayload(payload)) return payload;
    }
    return null;
}

/**
 * Writes the payload for one swipe (replacing an earlier one). Each location gets its own copy, so a written payload
 * is a new object (the derive cache relies on that).
 * @returns {boolean} False if the message cannot carry tracker data
 */
export function setNpcPayload(message, swipeId, payload) {
    if (!isAssistantMessage(message) || !isNpcPayload(payload)) return false;
    if (!isObject(message.extra)) message.extra = {};
    writeInto(message.extra, swipeId, payload);

    const swipeInfo = Array.isArray(message.swipe_info) ? message.swipe_info[swipeId] : null;
    if (isObject(swipeInfo)) {
        if (!isObject(swipeInfo.extra)) swipeInfo.extra = {};
        writeInto(swipeInfo.extra, swipeId, payload);
    }
    return true;
}

function writeInto(extra, swipeId, payload) {
    if (!isObject(extra[STORE_KEY])) extra[STORE_KEY] = {};
    extra[STORE_KEY][String(swipeId)] = structuredClone(payload);
}

function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}
