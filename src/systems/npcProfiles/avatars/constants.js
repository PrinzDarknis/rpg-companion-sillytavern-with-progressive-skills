/**
 * NPC Profiles — avatar constants (spec §11).
 */

/** Sub-folder of the user's image directory on the SillyTavern server that receives uploaded NPC avatars. */
export const AVATAR_FOLDER = 'rpg-companion-npcs';

/** Image MIME types accepted for a server upload → file extension (all in SillyTavern's MEDIA_EXTENSIONS). */
export const IMAGE_FORMATS = Object.freeze({
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/bmp': 'bmp',
});

/** Longest name part of an uploaded file's name. */
export const FILE_NAME_MAX = 40;
