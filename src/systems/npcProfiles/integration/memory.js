/**
 * NPC Profiles — memory requests in the host (spec §10): after a tracker update the triggered memory jobs run one at
 * a time through the same API path as the tracker request (the caller passes it as `generate`); results are stored on
 * the triggering message/swipe and the chat is saved. Failures show a warning toast; the segment stays open, so the
 * next trigger (or the manual one) retries. Never throws.
 */
import { chat, saveChatDebounced } from '../../../../../../../../script.js';
import { getSwipeData } from '../../../core/persistence.js';
import { i18n } from '../../../core/i18n.js';
import {
    MEMORY_REASONS, MEMORY_RESULTS, buildMemoryJob, enqueueMemoryTask, findMemoryTriggers, readInChatTime, runMemoryJob,
    segmentFirstTurn,
} from '../memory/index.js';
import {
    appendNpcMemory, getCurrentNpcState, getNpcPayload, getSelectedSwipeId, isAssistantMessage, resolveNpcStateAt, swipeSendDate,
} from '../store/index.js';
import { getNpcSchema, getProfilesConfig, isNpcProfilesActive } from './active.js';

/**
 * Memory jobs triggered by the tracker update stored on `messageIndex` (none while inactive or without NPC data).
 * @param {object[]} messages - The chat
 * @param {number} messageIndex - Assistant message of the tracker update
 * @returns {object[]}
 */
export function collectNpcMemoryJobs(messages, messageIndex) {
    if (!isNpcProfilesActive()) return [];
    const config = getProfilesConfig();
    const message = messages?.[messageIndex];
    const payload = getNpcPayload(message);
    if (!config.memory.enabled || !payload?.analysis) return [];
    const state = resolveNpcStateAt(messages, messageIndex);
    const triggers = findMemoryTriggers({ chat: messages, turn: messageIndex, state, analysis: payload.analysis, config });
    const context = { chat: messages, state, schema: getNpcSchema(), config, readTime: index => inChatTime(messages, index) };
    return triggers
        .map(trigger => buildMemoryJob({ ...context, trigger, target: targetOf(messages, messageIndex) }))
        .filter(Boolean);
}

/**
 * Queues the jobs; resolves with one result per job when they are done.
 * @param {object[]} jobs
 * @param {(messages: object[]) => Promise<string>} generate - Request path of the tracker update
 */
export function runNpcMemoryJobs(jobs, generate) {
    return Promise.all((jobs ?? []).map(job => enqueueMemoryTask(() => runAndReport(job, generate))));
}

/**
 * "Create memory now" (NPC window): memory of the NPC's open segment up to now, stored on the latest assistant
 * message's selected swipe.
 * @param {string} npcId
 * @param {(messages: object[]) => Promise<string>} generate
 * @returns {Promise<{ code: string }>}
 */
export function createNpcMemoryNow(npcId, generate) {
    if (!isNpcProfilesActive()) return Promise.resolve({ code: MEMORY_RESULTS.NO_TARGET });
    const lastIndex = chat.findLastIndex(isAssistantMessage);
    if (lastIndex === -1) return Promise.resolve({ code: MEMORY_RESULTS.NO_TARGET });
    const state = getCurrentNpcState(chat);
    const profile = state.profiles.find(p => p.id === npcId);
    const fromTurn = segmentFirstTurn(profile);
    const toTurn = state.presentIds.includes(npcId) ? lastIndex : profile?.lastSeenTurn;
    if (fromTurn === null || fromTurn > toTurn) return Promise.resolve({ code: MEMORY_RESULTS.NO_SEGMENT });
    const job = buildMemoryJob({
        chat, state, schema: getNpcSchema(), config: getProfilesConfig(),
        trigger: { npcId, reason: MEMORY_REASONS.MANUAL, fromTurn, toTurn },
        target: targetOf(chat, lastIndex),
        readTime: index => inChatTime(chat, index),
    });
    if (!job) return Promise.resolve({ code: MEMORY_RESULTS.NO_SEGMENT });
    return enqueueMemoryTask(() => runAndReport(job, generate));
}

async function runAndReport(job, generate) {
    const result = await runMemoryJob(job, { generate, store: storeMemory });
    if (result.code === MEMORY_RESULTS.FAILED) {
        console.warn(`[RPG Companion] NPC memory for ${job.name} failed:`, result.error);
        const text = i18n.getTranslation('npcProfiles.memoryFailed')
            || 'The memory of "{name}" could not be created. It will be retried later.';
        toastr.warning(text.replace('{name}', job.name), 'RPG Companion', { escapeHtml: true });
    } else if (result.code === MEMORY_RESULTS.TARGET_GONE) {
        console.debug(`[RPG Companion] NPC memory for ${job.name} dropped: the message no longer exists`);
    }
    return result;
}

function storeMemory(target, memory) {
    const result = appendNpcMemory(chat, target, memory);
    if (result.ok) saveChatDebounced();
    return result;
}

function targetOf(messages, index) {
    const swipeId = getSelectedSwipeId(messages[index]);
    const target = { messageIndex: index, swipeId };
    const sendDate = swipeSendDate(messages[index], swipeId);
    if (sendDate !== undefined) target.sendDate = sendDate;
    return target;
}

function inChatTime(messages, index) {
    const message = messages?.[index];
    if (!isAssistantMessage(message)) return '';
    return readInChatTime(getSwipeData(message, getSelectedSwipeId(message))?.infoBox ?? null);
}
