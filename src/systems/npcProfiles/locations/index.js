/**
 * NPC Profiles — location register (spec §12): reported location, known names for the tracker request, the "may but
 * need not appear" hint for the chat request. Pure; matching/adding is replayed in the store (apply-location.js).
 */
export { LOCATION_NAME_MAX, IGNORED_LOCATION_NAMES, KNOWN_NAMES_MAX, HINT_NPCS_MAX, HINT_LINE_MAX } from './constants.js';
export { readLocationName } from './register.js';
export { knownLocationNames, buildLocationRules } from './known-names.js';
export { npcShortLine } from './short-line.js';
export { isLocationHintDue, locationHintCandidates, buildLocationHint } from './hint.js';
