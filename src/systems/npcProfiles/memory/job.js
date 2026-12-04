/**
 * NPC Profiles memories — a memory job: everything the request needs, taken when the trigger fires (segment text,
 * profile, in-chat times, prompt), plus the message/swipe that will carry the result. Later chat changes (swipes,
 * new messages) do not change the job.
 */
import { buildMemoryMessages } from './prompt.js';
import { collectSegmentText } from './segment.js';

/**
 * @param {{ chat: object[], trigger: { npcId, reason, fromTurn, toTurn }, state: object, schema: object,
 *   config: object, target: { messageIndex, swipeId, sendDate }, readTime: (index: number) => string }} input
 *   readTime: in-chat time of an assistant message (Info Box), '' when unknown
 * @returns {object|null} Job, or null when the NPC is unknown or the segment has no text
 */
export function buildMemoryJob({ chat, trigger, state, schema, config, target, readTime }) {
    const profile = state?.profiles?.find(p => p.id === trigger.npcId);
    if (!profile) return null;
    const { text } = collectSegmentText(chat, trigger.fromTurn, trigger.toTurn, config.memory.maxChars);
    if (text === '') return null;
    const timeFrom = readTime(trigger.fromTurn);
    const timeTo = readTime(trigger.toTurn);
    return {
        ...trigger,
        name: profile.name,
        timeFrom,
        timeTo,
        hasLastMemory: profile.memories.length > 0,
        target: { ...target },
        messages: buildMemoryMessages({ profile, schema, segmentText: text, timeFrom, timeTo }),
    };
}
