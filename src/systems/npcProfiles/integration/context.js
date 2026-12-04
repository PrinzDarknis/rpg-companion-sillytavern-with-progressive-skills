/**
 * NPC Profiles — NPC part of the chat request context in separate/external mode (`generateContextualSummary`), which
 * is rebuilt for every generation: present/mentioned NPCs and, when due, the location hint (spec §12).
 */
import { chat } from '../../../../../../../../script.js';
import { committedTrackerData } from '../../../core/state.js';
import { buildNpcContextBlock, findMentionedProfiles } from '../ai/index.js';
import { buildLocationHint, isLocationHintDue, locationHintCandidates } from '../locations/index.js';
import { deriveNpcState, isAssistantMessage } from '../store/index.js';
import { getNpcSchema, getProfilesConfig, isNpcLocationsActive, isNpcProfilesActive } from './active.js';
import { generationBaseIndex } from './generation-base.js';

/** Recent texts searched for mentions: the latest user message and the last 2 messages before the base. */
const RECENT_MESSAGES = 2;

/**
 * @returns {string|null} The NPC block ('' when no NPC is present or mentioned), or null while the feature is inactive
 *   (→ baseline "Present Characters" summary)
 */
export function getNpcContextBlock() {
    if (!isNpcProfilesActive() || !Array.isArray(chat)) return null;
    const base = generationBaseIndex(chat);
    const state = deriveNpcState(chat, base);
    const present = state.presentIds.map(id => state.profiles.find(p => p.id === id)).filter(Boolean);
    const absent = state.profiles.filter(p => !state.presentIds.includes(p.id));
    const mentioned = findMentionedProfiles(absent, recentTexts(chat, base));
    const block = buildNpcContextBlock({
        present, mentioned, schema: getNpcSchema(), injectLast: getProfilesConfig().memory.injectLast,
        thoughtsById: lastThoughts(),
    });
    const hint = locationHint(state, base);
    return block && hint ? `${block}\n${hint}` : block || hint;
}

/** The location hint when due for this generation ('' otherwise). */
function locationHint(state, base) {
    if (!isNpcLocationsActive()) return '';
    const lastTurn = chat.slice(0, base).findLastIndex(isAssistantMessage);
    if (!isLocationHintDue(state, lastTurn, getProfilesConfig().locations.hintEveryTurns)) return '';
    return buildLocationHint(locationHintCandidates(state));
}

function recentTexts(messages, base) {
    const visible = messages.slice(0, base).filter(m => m && !m.is_system);
    const texts = visible.slice(-RECENT_MESSAGES).map(m => m.mes);
    const lastUser = [...visible].reverse().find(m => m.is_user);
    if (lastUser && !texts.includes(lastUser.mes)) texts.push(lastUser.mes);
    return texts;
}

/** Thoughts of the previous turn by NPC id (the committed characters are the rebuilt array with ids). */
function lastThoughts() {
    try {
        const characters = JSON.parse(committedTrackerData.characterThoughts ?? 'null');
        if (!Array.isArray(characters)) return {};
        return Object.fromEntries(characters.filter(c => c?.id && c.thoughts?.content).map(c => [c.id, c.thoughts.content]));
    } catch {
        return {};
    }
}
