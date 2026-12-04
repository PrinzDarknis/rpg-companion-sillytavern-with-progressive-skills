/**
 * NPC window — the actions behind the buttons. Each stores user actions (or runs a request) and reports whether the
 * window and the panel need a refresh. Never throws into the host.
 */
import { extensionSettings, isGenerating } from '../../../core/state.js';
import { safeGenerateRaw } from '../../../utils/responseExtractor.js';
import { generateWithExternalAPI } from '../../generation/apiClient.js';
import { regenerateAvatar } from '../../features/avatarGenerator.js';
import { ACTION_TYPES, MEMORY_RESULTS, buildDetailActions, findProfileById } from '../../npcProfiles/index.js';
import {
    createNpcMemoryNow, getNpcWindowState, removeNpcProfileAvatar, saveNpcActions, uploadNpcAvatarForProfile,
} from '../../npcProfiles/integration/index.js';
import { t } from './text.js';

const TOAST_TITLE = 'RPG Companion';

function toast(kind, text) {
    toastr[kind](text, TOAST_TITLE, { escapeHtml: true });
}

function profileOf(npcId) {
    return findProfileById(getNpcWindowState(), npcId);
}

/** Stores the actions; a failure shows a toast. @returns {boolean} True when everything was stored */
function store(actions) {
    const result = saveNpcActions(actions);
    if (!result.ok) toast('error', t('saveFailed'));
    return result.ok;
}

/** Detail form: only changed values become actions. @returns {boolean} changed */
export function saveNpcDraft(npcId, draft) {
    const profile = profileOf(npcId);
    if (!profile) return false;
    const { actions, ignored } = buildDetailActions(profile, draft);
    if (ignored.length > 0) toast('info', t('emptyIgnored'));
    if (actions.length === 0) {
        if (ignored.length === 0) toast('info', t('nothingChanged'));
        return false;
    }
    const ok = store(actions);
    if (ok) toast('success', t('saved'));
    return ok;
}

export function deleteNpc(npcId) {
    const profile = profileOf(npcId);
    if (!profile || !window.confirm(t('confirmDelete', { name: profile.name }))) return false;
    return store([{ type: ACTION_TYPES.DELETE, id: npcId }]);
}

export function mergeNpc(targetId, sourceId) {
    const target = profileOf(targetId);
    const source = profileOf(sourceId);
    if (!target || !source || target === source) return false;
    if (!window.confirm(t('confirmMerge', { name: target.name, source: source.name }))) return false;
    return store([{ type: ACTION_TYPES.MERGE, targetId, sourceId }]);
}

export function saveMemory(npcId, index, text) {
    const memory = profileOf(npcId)?.memories[index];
    const trimmed = String(text ?? '').trim();
    if (!memory || trimmed === memory.text) return false;
    if (trimmed === '') {
        toast('info', t('emptyIgnored'));
        return false;
    }
    return store([{ type: ACTION_TYPES.EDIT_MEMORY, id: npcId, index, text: trimmed }]);
}

export function deleteMemory(npcId, index) {
    const profile = profileOf(npcId);
    if (!profile?.memories[index] || !window.confirm(t('confirmDeleteMemory', { name: profile.name }))) return false;
    return store([{ type: ACTION_TYPES.DELETE_MEMORY, id: npcId, index }]);
}

export function renameLocation(name, newName) {
    const next = String(newName ?? '').trim();
    if (next === '' || next === name) return false;
    return store([{ type: ACTION_TYPES.RENAME_LOCATION, name, newName: next }]);
}

export function mergeLocation(targetName, sourceName) {
    if (!sourceName || sourceName === targetName) return false;
    if (!window.confirm(t('confirmMergeLocation', { name: targetName, source: sourceName }))) return false;
    return store([{ type: ACTION_TYPES.MERGE_LOCATIONS, targetName, sourceName }]);
}

export function removeAvatar(npcId) {
    const profile = profileOf(npcId);
    if (!profile || !window.confirm(t('confirmRemoveAvatar', { name: profile.name }))) return false;
    return removeNpcProfileAvatar(npcId);
}

/**
 * Lets the user pick an image; resolves after it was stored (false when cancelled or failed).
 * @returns {Promise<boolean>}
 */
export function uploadAvatar(npcId) {
    return new Promise(resolve => {
        const $input = $('<input type="file" accept="image/*" style="display: none;">');
        $input.on('change', function () {
            const file = this.files?.[0];
            if (!file) return resolve(false);
            const reader = new FileReader();
            reader.onload = async event => {
                try {
                    resolve(Boolean(await uploadNpcAvatarForProfile(npcId, event.target.result)));
                } catch (error) {
                    console.error('[RPG Companion] NPC avatar upload failed:', error);
                    resolve(false);
                }
            };
            reader.onerror = () => resolve(false);
            reader.readAsDataURL(file);
        });
        $input.trigger('click');
    });
}

/** Regenerates the avatar with the existing generator (the result binds itself to the profile). */
export async function regenerateNpcAvatar(npcId) {
    const profile = profileOf(npcId);
    if (!profile) return false;
    try {
        const url = await regenerateAvatar(profile.name);
        if (!url) toast('warning', t('regenerateFailed', { name: profile.name }));
        return Boolean(url);
    } catch (error) {
        console.error('[RPG Companion] NPC avatar regeneration failed:', error);
        toast('warning', t('regenerateFailed', { name: profile.name }));
        return false;
    }
}

/** "Create memory now": the memory request on the tracker's API path (not while a generation runs). */
export async function createMemoryNow(npcId) {
    const profile = profileOf(npcId);
    if (!profile) return false;
    if (isGenerating) {
        toast('info', t('busyGenerating'));
        return false;
    }
    const generate = messages => (extensionSettings.generationMode === 'external'
        ? generateWithExternalAPI(messages)
        : safeGenerateRaw({ prompt: messages, quietToLoud: false }));
    const result = await createNpcMemoryNow(npcId, generate);
    if (result.code === MEMORY_RESULTS.STORED) toast('success', t('memoryCreated', { name: profile.name }));
    else if (result.code === MEMORY_RESULTS.NO_SEGMENT) toast('info', t('noSegment', { name: profile.name }));
    else if (result.code === MEMORY_RESULTS.NO_TARGET) toast('info', t('noTarget'));
    return result.code === MEMORY_RESULTS.STORED;
}
