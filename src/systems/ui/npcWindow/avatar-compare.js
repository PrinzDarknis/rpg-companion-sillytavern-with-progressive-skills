/**
 * NPC window — flow of the avatar compare dialog (plan-npcs N11), started by "Regenerate":
 * 1. the LLM writes the image prompt and `/sd` creates a candidate — nothing is stored or bound yet;
 * 2. the dialog shows the current avatar and the candidate; "Retry" creates a new candidate from the edited prompt,
 *    else from the last prompt (no LLM call); the edited prompt lives only in the dialog state;
 * 3. "Use new" binds the candidate (name mapping + profile by id); "Keep current" and closing keep the current avatar.
 * Discarded generated images are deleted from the server; the current avatar is never deleted.
 */
import { createAvatarPrompt, generateAvatarImage } from '../../features/avatarGenerator.js';
import { findProfileById } from '../../npcProfiles/index.js';
import {
    createCompareState, failGenerating, filesToDelete, markDeleted, promptForRetry, setCandidate, setEditedPrompt,
    setEditing, startGenerating,
} from '../../npcProfiles/window/index.js';
import {
    applyGeneratedNpcAvatar, deleteGeneratedAvatarFile, getNpcWindowState, resolveProfilePortrait,
} from '../../npcProfiles/integration/index.js';
import { COMPARE_CLASS, renderAvatarCompare } from './avatar-compare-view.js';
import { t } from './text.js';

/**
 * @type {{ state: import('../../npcProfiles/window/avatar-compare.js').AvatarCompareState, $container: JQuery,
 *   onDone: (changed: boolean) => void }|null}
 */
let session = null;

/** @returns {boolean} */
export function isAvatarCompareOpen() {
    return session !== null;
}

/** For tests: the dialog state (or null). */
export function getAvatarCompareState() {
    return session ? session.state : null;
}

/**
 * "Regenerate": generates a candidate and opens the dialog in `$container`.
 * @param {string} npcId
 * @param {{ $container: JQuery, isAlive: () => boolean, onDone: (changed: boolean) => void }} host
 *   `isAlive` tells whether the window is still open; `onDone` runs after a choice (changed = avatar replaced)
 * @returns {Promise<boolean>} True when the dialog opened
 */
export async function startAvatarCompare(npcId, { $container, isAlive, onDone }) {
    cancelAvatarCompare();
    const profile = findProfileById(getNpcWindowState(), npcId);
    if (!profile) return false;
    const { name } = profile;
    try {
        const prompt = await createAvatarPrompt(name);
        const url = await generateAvatarImage(prompt, name);
        if (!url) {
            toast('warning', t('regenerateFailed', { name }));
            return false;
        }
        if (!isAlive() || session) {
            await deleteGeneratedAvatarFile(url); // window closed (or another dialog opened) meanwhile
            return false;
        }
        const current = resolveProfilePortrait(findProfileById(getNpcWindowState(), npcId) ?? profile);
        session = { state: createCompareState({ npcId, name, current, candidate: url, prompt }), $container, onDone };
        render();
        session.$container.find('[data-action="compare-use-new"]').trigger('focus');
        return true;
    } catch (error) {
        console.error('[RPG Companion] NPC avatar regeneration failed:', error);
        toast('warning', t('regenerateFailed', { name }));
        return false;
    }
}

/**
 * Click on a `compare-*` action inside the dialog.
 * @param {string} action
 * @returns {boolean} True when the action belonged to the dialog
 */
export function handleAvatarCompareAction(action) {
    if (!action.startsWith('compare-')) return false;
    if (!session) return true;
    switch (action) {
        case 'compare-close':
        case 'compare-keep-current': cancelAvatarCompare(); break;
        case 'compare-use-new': useNew(); break;
        case 'compare-retry': void retry(); break;
        case 'compare-edit-prompt': update(setEditing(session.state, true)); break;
        case 'compare-cancel-edit': update(setEditing(session.state, false)); break;
        case 'compare-send-prompt': sendPrompt(); break;
        default: break;
    }
    return true;
}

/** Closes the dialog keeping the current avatar (the candidate file is deleted). No-op when closed. */
export function cancelAvatarCompare() {
    if (!session) return;
    const { state, onDone } = close();
    deleteFiles(filesToDelete(state, 'keep'));
    onDone(false);
}

function useNew() {
    if (session.state.generating) return;
    const { state, onDone } = close();
    const changed = applyGeneratedNpcAvatar(state.npcId, state.candidate);
    if (!changed) {
        toast('error', t('saveFailed'));
        deleteFiles(filesToDelete(state, 'keep'));
    }
    onDone(changed);
}

function sendPrompt() {
    const text = session.$container.find('[data-compare-prompt]').val();
    const next = setEditedPrompt(session.state, text);
    update(next);
    if (next.error === null) void retry();
}

async function retry() {
    const current = session;
    if (current.state.generating) return;
    const prompt = promptForRetry(current.state);
    update(startGenerating(current.state));
    const url = await generateAvatarImage(prompt, current.state.name);
    if (session !== current) {
        if (url) deleteFiles([url]); // dialog closed meanwhile
        return;
    }
    if (!url) {
        update(failGenerating(current.state));
        return;
    }
    const replaced = filesToDelete(current.state, 'replace');
    update(markDeleted(setCandidate(current.state, url, prompt), replaced));
    deleteFiles(replaced);
}

function update(state) {
    session.state = state;
    render();
}

function render() {
    session.$container.find(`.${COMPARE_CLASS}`).remove();
    session.$container.append(renderAvatarCompare(session.state));
    if (session.state.editing) session.$container.find('[data-compare-prompt]').trigger('focus');
}

function close() {
    const closed = session;
    session = null;
    closed.$container.find(`.${COMPARE_CLASS}`).remove();
    return closed;
}

function deleteFiles(files) {
    for (const file of files) void deleteGeneratedAvatarFile(file);
}

function toast(kind, text) {
    toastr[kind](text, 'RPG Companion', { escapeHtml: true });
}
