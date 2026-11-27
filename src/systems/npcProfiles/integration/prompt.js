/**
 * NPC Profiles — prompt hooks for the tracker request. Both return the baseline (null / '') while the feature is
 * inactive, so prompts stay byte-identical.
 */
import { chat } from '../../../../../../../../script.js';
import { buildProfileCharactersInstruction, NPC_PROFILE_RULES, rebuildCharacters } from '../ai/index.js';
import { deriveNpcState, isAssistantMessage } from '../store/index.js';
import { getNpcSchema, isNpcProfilesActive } from './active.js';

/** @returns {string|null} The `characters` skeleton with ids and all tracked fields, or null (baseline skeleton). */
export function getNpcCharactersInstruction() {
    return isNpcProfilesActive() ? buildProfileCharactersInstruction(getNpcSchema()) : null;
}

/** @returns {string} Rules for ids, changed-only fields and `left`, or '' while inactive. */
export function getNpcProfileRules() {
    return isNpcProfilesActive() ? NPC_PROFILE_RULES : '';
}

/**
 * Characters for <previous> of the tracker request, taken from the derived profiles instead of the committed
 * `characterThoughts`: a failed tracker turn stores empty tracker data, which would otherwise hide all ids from the
 * next request (measured with the real model: duplicates followed). Base = state before the message being analysed.
 * @returns {object[]|null} Present NPCs (id, all tracked fields, relationship, stats), or null → baseline
 *   (inactive, or no NPC present in the derived state, e.g. before the first profile turn)
 */
export function getNpcPreviousCharacters() {
    if (!isNpcProfilesActive() || !Array.isArray(chat)) return null;
    const target = isAssistantMessage(chat[chat.length - 1]) ? chat.length - 1 : chat.length;
    const state = deriveNpcState(chat, target);
    if (state.presentIds.length === 0) return null;
    return rebuildCharacters(state, getNpcSchema());
}
