/**
 * NPC Profiles — state of the avatar compare dialog of the NPC window (plan-npcs N11). Pure: every transition returns
 * a new state.
 *
 * The dialog compares the current avatar with a generated candidate. "Retry" generates a new candidate from the edited
 * prompt, or else from the last prompt. The edited prompt lives only in this state, never in settings, caches or the
 * chat. Every image generated in the dialog is listed in `created`, so that discarded ones can be deleted; the
 * current avatar is never deleted.
 */
import { isServerImagePath } from '../avatars/index.js';

/**
 * @typedef {object} AvatarCompareState
 * @property {string} npcId
 * @property {string} name - Name of the NPC when the dialog was opened
 * @property {string} current - Current portrait (profile avatar or the baseline fallback chain)
 * @property {string} candidate - The generated image shown on the right
 * @property {string} lastPrompt - Image prompt of the candidate
 * @property {string|null} editedPrompt - Prompt edited by the user (dialog only)
 * @property {boolean} editing - The prompt editor is open
 * @property {boolean} generating - A retry is running
 * @property {string|null} error - Text key of the last error
 * @property {string[]} created - Images generated in this dialog and not deleted yet
 */

/**
 * @param {{ npcId: string, name: string, current: string, candidate: string, prompt: string }} input
 * @returns {AvatarCompareState}
 */
export function createCompareState({ npcId, name, current, candidate, prompt }) {
    return {
        npcId, name, current, candidate, lastPrompt: prompt, editedPrompt: null,
        editing: false, generating: false, error: null, created: [candidate],
    };
}

/** @returns {string} The prompt for the next retry: the edited one, else the last one used */
export function promptForRetry(state) {
    return state.editedPrompt ?? state.lastPrompt;
}

/** Opens (true) or closes (false) the prompt editor. */
export function setEditing(state, editing) {
    return { ...state, editing: Boolean(editing), error: null };
}

/**
 * Stores the edited prompt (trimmed). An empty text is refused (`error: 'emptyPrompt'`).
 * @returns {AvatarCompareState}
 */
export function setEditedPrompt(state, text) {
    const prompt = String(text ?? '').trim();
    if (prompt === '') return { ...state, error: 'emptyPrompt' };
    return { ...state, editedPrompt: prompt, editing: false, error: null };
}

export function startGenerating(state) {
    return { ...state, generating: true, editing: false, error: null };
}

/** A retry failed: the previous candidate stays. */
export function failGenerating(state) {
    return { ...state, generating: false, error: 'retryFailed' };
}

/** A retry succeeded: the new candidate replaces the previous one (delete that one: `filesToDelete(…, 'replace')`). */
export function setCandidate(state, url, prompt) {
    return {
        ...state, candidate: url, lastPrompt: prompt, generating: false, error: null,
        created: [...state.created, url],
    };
}

/**
 * Generated files to delete from the server:
 * - `'replace'`: the candidate that a retry result is about to replace;
 * - `'keep'`: the candidate when the current avatar is kept (also when the dialog is closed);
 * - `'use'`: nothing (the candidate becomes the avatar).
 * Only files generated in this dialog and stored on the server; never the current avatar.
 * @param {AvatarCompareState} state
 * @param {'replace'|'keep'|'use'} choice
 * @returns {string[]}
 */
export function filesToDelete(state, choice) {
    if (choice === 'use') return [];
    const file = state.candidate;
    if (file === state.current || !state.created.includes(file) || !isServerImagePath(file)) return [];
    return [file];
}

/** @returns {AvatarCompareState} The state after `files` were deleted (no longer tracked in `created`) */
export function markDeleted(state, files) {
    return { ...state, created: state.created.filter(file => !files.includes(file)) };
}
