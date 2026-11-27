/**
 * NPC Profiles — the chat position a generation builds on: the message being generated is excluded. While the latest
 * message is an assistant message (tracker update of that message, swipe/regenerate/continue of it) the base is the
 * state before it; otherwise (a new reply after the user's message) the state after the whole chat.
 */
import { isAssistantMessage } from '../store/index.js';

/** @returns {number} Index to pass to deriveNpcState */
export function generationBaseIndex(chat) {
    if (!Array.isArray(chat)) return 0;
    return isAssistantMessage(chat[chat.length - 1]) ? chat.length - 1 : chat.length;
}
