/**
 * NPC Profiles — avatars bound to the profile id (spec §11): lookup order, adoption of name-mapped avatars, helpers for
 * storing uploads as files on the SillyTavern server. Pure; the host adapter is integration/avatars.js.
 */
export { AVATAR_FOLDER, IMAGE_FORMATS, FILE_NAME_MAX } from './constants.js';
export { isDataUri, parseImageDataUri } from './data-uri.js';
export { avatarFileName } from './file-name.js';
export { findProfileForName, profileAvatarFor, lookupNpcAvatar, nameAvatar, isAvatarRef } from './lookup.js';
export { findAvatarAdoptions } from './adopt.js';
export { isServerImagePath } from './image-path.js';
