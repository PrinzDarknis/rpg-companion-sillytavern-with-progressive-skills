/**
 * NPC Profiles location register — constants (spec §12).
 */

/** Longest location name taken from the Info Box (longer values are no place names). */
export const LOCATION_NAME_MAX = 120;

/** Placeholder values of the Info Box `location` widget that are not registered (compared case-insensitively). */
export const IGNORED_LOCATION_NAMES = Object.freeze(['location', 'unknown', 'unknown location', 'n/a', 'none']);

/** Known location names listed in the tracker prompt (most recently seen first). */
export const KNOWN_NAMES_MAX = 30;

/** NPCs listed in one location hint (most recently seen first). */
export const HINT_NPCS_MAX = 10;

/** Length of the short line per NPC in the location hint. */
export const HINT_LINE_MAX = 120;
