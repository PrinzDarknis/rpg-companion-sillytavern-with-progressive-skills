/**
 * NPC Profiles memories — the message text of an appearance segment (spec §10): from the user message(s) leading to
 * the segment's first turn up to its last turn; system messages are skipped. Capped at `maxChars`: the oldest
 * messages are dropped first, a single message that is still too long keeps its end.
 */
import { isAssistantMessage } from '../store/index.js';

/**
 * @param {object[]} chat
 * @param {number} fromTurn - First assistant message of the segment
 * @param {number} toTurn - Last assistant message of the segment
 * @param {number} maxChars
 * @returns {{ text: string, truncated: boolean }}
 */
export function collectSegmentText(chat, fromTurn, toTurn, maxChars) {
    const messages = Array.isArray(chat) ? chat : [];
    let start = Math.min(fromTurn, messages.length);
    while (start > 0 && !isAssistantMessage(messages[start - 1])) start--;
    const lines = [];
    for (let i = start; i <= toTurn && i < messages.length; i++) {
        const message = messages[i];
        if (!message || message.is_system || typeof message.mes !== 'string' || message.mes.trim() === '') continue;
        lines.push(`${speaker(message)}: ${message.mes.trim()}`);
    }
    let truncated = false;
    while (lines.length > 1 && joinedLength(lines) > maxChars) {
        lines.shift();
        truncated = true;
    }
    let text = lines.join('\n\n');
    if (text.length > maxChars) {
        text = '…' + text.slice(text.length - maxChars + 1);
        truncated = true;
    }
    return { text, truncated };
}

function speaker(message) {
    const name = typeof message.name === 'string' ? message.name.trim() : '';
    return name || (message.is_user ? 'User' : 'Narrator');
}

function joinedLength(lines) {
    return lines.reduce((sum, line) => sum + line.length, 0) + 2 * (lines.length - 1);
}
