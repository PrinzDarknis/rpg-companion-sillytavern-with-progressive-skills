/**
 * NPC Profiles — constants and defaults (spec §5, §6).
 */
export const SCHEMA_VERSION = 1;

/** Prefix of chat-local NPC ids (`npc_1`, `npc_2`, …). */
export const NPC_ID_PREFIX = 'npc_';

/** Stat values are integers in this range (as the existing Present Characters stats). */
export const STAT_MIN = 0;
export const STAT_MAX = 100;

/** Memory settings (preset, `trackerConfig.presentCharacters.profiles.memory`). */
export const MEMORY_DEFAULTS = Object.freeze({
    enabled: true,
    absentAfterTurns: 3,
    maxSegmentTurns: 20,
    maxChars: 12000,
    injectLast: 3,
});

/** Location register settings (preset, `trackerConfig.presentCharacters.profiles.locations`). */
export const LOCATION_DEFAULTS = Object.freeze({
    enabled: true,
    hintEveryTurns: 10,
});
