/**
 * NPC Profiles — deriving the state at a position in the chat by replaying the payloads of the selected swipes.
 *
 * Only deltas are stored, so the state is a replay from the start of the chat. A single chain cache keeps the states
 * of the last replay: while the payload objects of the selected swipes are the same objects as before, their states
 * are reused, so normally only new payloads are applied. Swipe changes, deletions, edits (payloads are always written
 * as new objects) and chat switches change the chain and recompute from the first difference. Message indices are
 * taken at replay time, so the "turns" stay consistent when earlier messages are deleted.
 */
import { createEmptyNpcState } from '../model/index.js';
import { applyPayload } from './apply-payload.js';
import { getNpcPayload } from './swipe-payload.js';

/** @type {{ payload: object, turn: number, state: object }[]} */
let chainCache = [];

/** Clears the replay cache (tests, chat change). */
export function clearNpcStateCache() {
    chainCache = [];
}

/**
 * Base state for message `messageIndex` (N-1 rule): only payloads of messages before the index are applied.
 * @param {object[]} chat - Chat messages
 * @param {number} messageIndex - May equal chat.length (state after the whole chat)
 * @returns {object} Derived state (treat as read-only)
 */
export function deriveNpcState(chat, messageIndex) {
    const messages = Array.isArray(chat) ? chat : [];
    const end = Math.max(0, Math.min(messageIndex, messages.length));
    let state = createEmptyNpcState();
    let link = 0;
    let reuse = true;
    const chain = [];
    for (let turn = 0; turn < end; turn++) {
        const payload = getNpcPayload(messages[turn]);
        if (!payload) continue;
        const cached = chainCache[link];
        if (reuse && cached && cached.payload === payload && cached.turn === turn) {
            state = cached.state;
        } else {
            reuse = false;
            state = applyPayload(state, payload, turn);
        }
        chain.push({ payload, turn, state });
        link++;
    }
    // Keep the longer chain: deriving an earlier position must not throw away the cached tail.
    if (!reuse || chain.length >= chainCache.length) chainCache = chain;
    return state;
}

/** State shown for message `messageIndex`: including its own selected swipe's payload. */
export function resolveNpcStateAt(chat, messageIndex) {
    return deriveNpcState(chat, messageIndex + 1);
}

/** Current state of the chat (display; base of the next turn). */
export function getCurrentNpcState(chat) {
    return deriveNpcState(chat, Array.isArray(chat) ? chat.length : 0);
}
