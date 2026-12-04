/**
 * NPC Profiles — data model (pure logic, no host or DOM imports).
 */
export { SCHEMA_VERSION, NPC_ID_PREFIX, STAT_MIN, STAT_MAX, MEMORY_DEFAULTS, LOCATION_DEFAULTS } from './constants.js';
export { DEFAULT_PROFILE_FIELDS } from './default-fields.js';
export { fieldKey } from './field-key.js';
export { createDefaultProfilesConfig, normalizeProfilesConfig } from './config.js';
export { resolveTrackedFields } from './fields.js';
export { normalizeName, namesEqual, matchesName, findProfileByName, findLocationByName } from './names.js';
export { isNpcId, sanitizeText, sanitizeStatValue } from './validation.js';
export { createEmptyNpcState, formatNpcId, allocateNpcId, reserveNpcId, findProfileById } from './npc-state.js';
export { createProfile, renameProfile, applyProfileUpdate, mergeProfiles } from './profile.js';
export {
    createLocation, addNpcToLocation, removeNpcFromLocation, replaceNpcInLocation, renameLocation, mergeLocations,
} from './location.js';
