/**
 * NPC Profiles — storage constants.
 *
 * The per-swipe payload lives under its own message key (not inside `rpg_companion_swipes`), so the existing tracker
 * restore logic (`getSwipeData`, `hasTrackerPayload`, inheritance) never sees a slot holding only NPC profile data.
 */
export const STORE_KEY = 'rpg_companion_npc_profiles';

/** Version of the per-swipe payload format. */
export const PAYLOAD_VERSION = 1;

/** User actions (NPC window, inline edits), stored in order in `payload.actions`. */
export const ACTION_TYPES = Object.freeze({
    CREATE: 'create',               // { id, name, emoji? }  (id allocated when stored)
    UPDATE: 'update',               // { id, fields?, stats?, relationship?, emoji? }
    RENAME: 'rename',               // { id, name }
    DELETE: 'delete',               // { id }
    MERGE: 'merge',                 // { targetId, sourceId }
    SET_AVATAR: 'set-avatar',       // { id, avatar: string|null }
    EDIT_MEMORY: 'edit-memory',     // { id, index, text }
    DELETE_MEMORY: 'delete-memory', // { id, index }
    RENAME_LOCATION: 'rename-location', // { name, newName }
    MERGE_LOCATIONS: 'merge-locations', // { targetName, sourceName }
    PRESENCE: 'presence',           // { id, present: boolean }  (panel: add to / remove from the scene)
});

/** Result code of saveNpcUserAction: the chat has no assistant message that could carry the action. */
export const ACTION_NO_TARGET = 'NO_TARGET';

/** Result code of saveNpcUserAction: the action refers to an unknown NPC/location or is malformed. */
export const ACTION_INVALID = 'INVALID';

/** Result code of appendNpcMemory: the target message/swipe no longer exists (deleted, chat changed). */
export const MEMORY_TARGET_GONE = 'TARGET_GONE';
