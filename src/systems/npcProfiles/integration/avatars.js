/**
 * NPC Profiles — avatars in the host (spec §11). While the feature is active:
 * - lookup: profile avatar (id-bound) → `npcAvatars[name]` → SillyTavern character → fallback image;
 * - upload and auto-generation set the profile avatar and `npcAvatars[name]` (name reuse as before);
 * - uploads are stored as image files on the SillyTavern server (`/api/images/upload`), only the path is kept; if the
 *   upload fails the data URI is kept as before;
 * - adoption after each tracker update: profiles without avatar take the reference of `npcAvatars[name]` (current or
 *   former name); a legacy base64 entry is first stored as a file and the global entry is replaced by its path.
 * While inactive every function is a no-op / returns the baseline result.
 */
import { chat, getCurrentChatId, saveChatDebounced } from '../../../../../../../../script.js';
import { saveBase64AsFile } from '../../../../../../../utils.js';
import { deleteMediaFromServer } from '../../../../../../../chats.js';
import { extensionSettings } from '../../../core/state.js';
import { saveSettings } from '../../../core/persistence.js';
import { resolvePresentCharacterPortrait } from '../../../utils/presentCharacters.js';
import {
    AVATAR_FOLDER, avatarFileName, findAvatarAdoptions, findProfileForName, isAvatarRef, isDataUri, isServerImagePath,
    parseImageDataUri, profileAvatarFor,
} from '../avatars/index.js';
import { namesEqual } from '../model/index.js';
import { ACTION_TYPES, getCurrentNpcState, saveNpcUserAction } from '../store/index.js';
import { getProfilesConfig, isNpcProfilesActive } from './active.js';

/** Data URIs whose upload failed in this session (not retried on every tracker update). */
const failedUploads = new Set();

/**
 * @param {string} name - Displayed NPC name
 * @returns {string|null} The avatar of the profile shown under `name` (null while inactive)
 */
export function getNpcProfileAvatar(name) {
    if (!isNpcProfilesActive()) return null;
    return profileAvatarFor(getCurrentNpcState(chat), name);
}

/**
 * Portrait for the Present Characters panel, the alternate panel and encounters: the profile avatar first, then the
 * baseline chain (`npcAvatars[name]` → SillyTavern character → fallback).
 * @param {string} name
 * @returns {string}
 */
export function resolveNpcPortrait(name) {
    return getNpcProfileAvatar(name) ?? resolvePresentCharacterPortrait(name);
}

/**
 * Stores a base64 image data URI as a file on the SillyTavern server.
 * @param {string} dataUri
 * @param {string} name - NPC name (part of the file name)
 * @returns {Promise<string|null>} Server path (e.g. `/user/images/rpg-companion-npcs/Mary_….png`), null on failure
 */
export async function storeNpcAvatarImage(dataUri, name) {
    const image = parseImageDataUri(dataUri);
    if (!image) return null;
    try {
        const path = await saveBase64AsFile(image.base64, AVATAR_FOLDER, avatarFileName(name), image.format);
        return typeof path === 'string' && path !== '' ? path : null;
    } catch (error) {
        console.warn('[RPG Companion] NPC avatar: upload to the server failed, keeping the image inline', error);
        return null;
    }
}

/**
 * Binds `avatar` to the profile shown under `name` (stored as a user action on the latest assistant message).
 * @returns {boolean} True when a profile was changed
 */
export function bindNpcProfileAvatar(name, avatar) {
    if (!isNpcProfilesActive()) return false;
    const profile = findProfileForName(getCurrentNpcState(chat).profiles, name);
    if (!profile || profile.avatar === avatar) return false;
    const result = saveNpcUserAction(chat, getProfilesConfig(), { type: ACTION_TYPES.SET_AVATAR, id: profile.id, avatar });
    if (result.ok) saveChatDebounced();
    return result.ok;
}

/**
 * Avatar upload while the feature is active: file on the server (fallback: the data URI), set as `npcAvatars[name]`
 * and as the avatar of the profile shown under `name`.
 * @param {string} name
 * @param {string} dataUri - The selected image as data URI
 * @returns {Promise<string>} The stored reference
 */
export async function uploadNpcAvatar(name, dataUri) {
    const chatId = getCurrentChatId();
    const ref = (await storeNpcAvatarImage(dataUri, name)) ?? dataUri;
    setNameAvatar(name, ref);
    if (getCurrentChatId() === chatId) bindNpcProfileAvatar(name, ref);
    return ref;
}

/**
 * Adoption (spec §11): profiles without avatar take the reference of `npcAvatars[name]` (current or former name).
 * Runs after each tracker update; one user action per adopted profile.
 * @returns {Promise<number>} Number of adopted avatars
 */
export async function adoptNpcAvatars() {
    if (!isNpcProfilesActive()) return 0;
    const chatId = getCurrentChatId();
    let adopted = 0;
    for (const { id, name, avatar } of findAvatarAdoptions(getCurrentNpcState(chat), extensionSettings.npcAvatars)) {
        let ref = avatar;
        if (isDataUri(avatar)) {
            if (failedUploads.has(avatar)) continue;
            ref = await storeNpcAvatarImage(avatar, name);
            if (getCurrentChatId() !== chatId) break;
            if (!ref) {
                failedUploads.add(avatar); // stays readable through the name mapping
                continue;
            }
            if (extensionSettings.npcAvatars?.[name] === avatar) setNameAvatar(name, ref);
        }
        const result = saveNpcUserAction(chat, getProfilesConfig(), { type: ACTION_TYPES.SET_AVATAR, id, avatar: ref });
        if (result.ok) adopted++;
    }
    if (adopted > 0) saveChatDebounced();
    return adopted;
}

/**
 * Portrait of one profile (NPC window): its own avatar, else the baseline chain of its current name.
 * @param {{ name: string, avatar: string|null }} profile
 * @returns {string}
 */
export function resolveProfilePortrait(profile) {
    return isAvatarRef(profile?.avatar) ? profile.avatar : resolvePresentCharacterPortrait(profile?.name ?? '');
}

/**
 * Avatar upload for one profile (NPC window): like `uploadNpcAvatar`, but bound by id (two NPCs may share a name).
 * @param {string} npcId
 * @param {string} dataUri
 * @returns {Promise<string|null>} The stored reference, null when the profile no longer exists
 */
export async function uploadNpcAvatarForProfile(npcId, dataUri) {
    if (!isNpcProfilesActive()) return null;
    const chatId = getCurrentChatId();
    const profile = getCurrentNpcState(chat).profiles.find(p => p.id === npcId);
    if (!profile) return null;
    const ref = (await storeNpcAvatarImage(dataUri, profile.name)) ?? dataUri;
    if (getCurrentChatId() !== chatId) return null;
    setNameAvatar(profile.name, ref);
    const result = saveNpcUserAction(chat, getProfilesConfig(), { type: ACTION_TYPES.SET_AVATAR, id: npcId, avatar: ref });
    if (result.ok) saveChatDebounced();
    return ref;
}

/**
 * Removes the avatar of a profile (NPC window, spec §11): the profile reference and the name-based entries of its
 * current name and of former names pointing at the same image — otherwise the adoption would bind them again.
 * Image files on the server are kept (they may be used elsewhere).
 * @param {string} npcId
 * @returns {boolean} True when something was removed
 */
export function removeNpcProfileAvatar(npcId) {
    if (!isNpcProfilesActive()) return false;
    const profile = getCurrentNpcState(chat).profiles.find(p => p.id === npcId);
    if (!profile) return false;
    let removed = false;
    const avatars = extensionSettings.npcAvatars ?? {};
    for (const key of Object.keys(avatars)) {
        const current = namesEqual(key, profile.name);
        const former = profile.formerNames.some(name => namesEqual(name, key)) && profile.avatar && avatars[key] === profile.avatar;
        if (current || former) {
            delete avatars[key];
            removed = true;
        }
    }
    if (removed) saveSettings();
    if (profile.avatar !== null) {
        const result = saveNpcUserAction(chat, getProfilesConfig(), { type: ACTION_TYPES.SET_AVATAR, id: npcId, avatar: null });
        if (result.ok) {
            saveChatDebounced();
            removed = true;
        }
    }
    return removed;
}

/**
 * Avatar compare dialog (NPC window, "Use new"): binds a generated image to the profile by id and sets it as the
 * name-based avatar of its current name — the same result as the baseline generation.
 * @param {string} npcId
 * @param {string} url - Image path returned by `/sd`
 * @returns {boolean} True when the profile was changed
 */
export function applyGeneratedNpcAvatar(npcId, url) {
    if (!isNpcProfilesActive() || !isAvatarRef(url)) return false;
    const profile = getCurrentNpcState(chat).profiles.find(p => p.id === npcId);
    if (!profile) return false;
    setNameAvatar(profile.name, url);
    const result = saveNpcUserAction(chat, getProfilesConfig(), { type: ACTION_TYPES.SET_AVATAR, id: npcId, avatar: url });
    if (result.ok) saveChatDebounced();
    return result.ok;
}

/**
 * Avatar compare dialog: deletes a discarded generated image from the server. Only files in the user's image folder,
 * and never one that is still used as a name-based or profile avatar. Failures are only logged.
 * @param {string} url
 * @returns {Promise<boolean>} True when the file was deleted
 */
export async function deleteGeneratedAvatarFile(url) {
    if (!isServerImagePath(url) || isAvatarInUse(url)) return false;
    try {
        return Boolean(await deleteMediaFromServer(url, true));
    } catch (error) {
        console.warn('[RPG Companion] NPC avatar: deleting a discarded image failed', error);
        return false;
    }
}

function isAvatarInUse(url) {
    if (Object.values(extensionSettings.npcAvatars ?? {}).includes(url)) return true;
    return getCurrentNpcState(chat).profiles.some(profile => profile.avatar === url);
}

function setNameAvatar(name, ref) {
    if (!extensionSettings.npcAvatars) extensionSettings.npcAvatars = {};
    extensionSettings.npcAvatars[name] = ref;
    saveSettings();
}
