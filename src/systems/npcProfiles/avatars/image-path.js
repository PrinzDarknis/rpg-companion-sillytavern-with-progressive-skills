/**
 * NPC Profiles — image files on the SillyTavern server (NPC window, avatar compare dialog).
 */

/** Server paths of the user's image folder: `/user/images/…` (as returned by `/sd` and the image upload). */
const SERVER_IMAGE_PATH = /^\/?user\/images\/[^?#\\]+$/;

/**
 * @param {unknown} url
 * @returns {boolean} True for a file in the user's image folder on the server (never data URIs, external URLs or
 *   paths leaving the folder) — only such files may be deleted.
 */
export function isServerImagePath(url) {
    if (typeof url !== 'string' || !SERVER_IMAGE_PATH.test(url)) return false;
    return !url.split('/').some(part => part === '..' || part === '.');
}
