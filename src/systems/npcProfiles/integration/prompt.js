/**
 * NPC Profiles — prompt hooks for the tracker request. Both return the baseline (null / '') while the feature is
 * inactive, so prompts stay byte-identical.
 */
import { buildProfileCharactersInstruction, NPC_PROFILE_RULES } from '../ai/index.js';
import { getNpcSchema, isNpcProfilesActive } from './active.js';

/** @returns {string|null} The `characters` skeleton with ids and all tracked fields, or null (baseline skeleton). */
export function getNpcCharactersInstruction() {
    return isNpcProfilesActive() ? buildProfileCharactersInstruction(getNpcSchema()) : null;
}

/** @returns {string} Rules for ids, changed-only fields and `left`, or '' while inactive. */
export function getNpcProfileRules() {
    return isNpcProfilesActive() ? NPC_PROFILE_RULES : '';
}
