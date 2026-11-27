/**
 * NPC Profiles memories — the memory request (spec §10): one compact paragraph of what the NPC experienced in the
 * segment; the model decides whether it is a new memory or a merged replacement of the last one (close in in-chat
 * time). Messages in the chat-completion format used by the tracker request.
 */
import { formatTimeRange } from './in-chat-time.js';

export const MEMORY_SYSTEM_PROMPT = 'You keep the memories of characters in an ongoing roleplay. '
    + 'You answer with JSON only, without any other text.';

/**
 * @param {{ profile: object, schema: object, segmentText: string, timeFrom: string, timeTo: string }} input
 *   timeTo is the current in-chat time (end of the segment)
 * @returns {{ role: string, content: string }[]}
 */
export function buildMemoryMessages({ profile, schema, segmentText, timeFrom, timeTo }) {
    const name = profile.name;
    const last = profile.memories?.at(-1) ?? null;
    let content = `Character: ${name}\n`;
    for (const field of schema?.trackedFields ?? []) {
        const value = profile.fields?.[field.id];
        if (value) content += `${field.name}: ${value}\n`;
    }
    if (profile.relationship) content += `Relationship: ${profile.relationship}\n`;

    content += '\nLast memory of ' + name + ': ';
    content += last ? `[${formatTimeRange(last.timeFrom, last.timeTo) || 'time unknown'}] ${last.text}\n` : 'none\n';
    content += `\nIn-chat time of the new events: ${formatTimeRange(timeFrom, timeTo) || 'unknown'}\n`;
    content += `\n<messages>\n${segmentText}\n</messages>\n`;

    content += `\nTask: Write the memory ${name} keeps of the events in <messages>: what ${name} did, experienced and `
        + 'learned (names, places, deals, promises, secrets, feelings towards others). One compact paragraph in third '
        + 'person, past tense, as few words as possible (at most 80 words), no lists. Use only facts stated in '
        + '<messages> (and in the last memory when merging): do not invent events, causes or feelings.\n';
    content += last
        ? `If the new events continue the last memory closely in in-chat time (same day, same occasion), write ONE `
            + `merged memory that replaces the last memory: it must keep the important facts of the last memory and add `
            + `the new events (at most 100 words), and answer with "mode": "merge". Otherwise answer with "mode": "new" `
            + `and describe only the new events.\n`
        : 'Answer with "mode": "new".\n';
    content += 'Answer format: {"mode": "new", "memory": "…"}';
    return [
        { role: 'system', content: MEMORY_SYSTEM_PROMPT },
        { role: 'user', content },
    ];
}
