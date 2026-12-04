/**
 * NPC Profiles — configuration (stored in extensionSettings.trackerConfig.presentCharacters.profiles, part of presets).
 *
 * Shape:
 *   { schemaVersion, enabled,
 *     memory: { enabled, absentAfterTurns, maxSegmentTurns, maxChars, injectLast },
 *     locations: { enabled, hintEveryTurns } }
 *   enabled: master switch (off = baseline Present Characters behaviour)
 */
import { LOCATION_DEFAULTS, MEMORY_DEFAULTS, SCHEMA_VERSION } from './constants.js';

/** @returns {object} A new, disabled configuration with default settings. */
export function createDefaultProfilesConfig() {
    return {
        schemaVersion: SCHEMA_VERSION,
        enabled: false,
        memory: { ...MEMORY_DEFAULTS },
        locations: { ...LOCATION_DEFAULTS },
    };
}

/**
 * Returns a complete configuration: missing or wrongly typed values get their defaults; numbers must be positive
 * integers (otherwise the default is used). Anything that is not an object yields the default configuration.
 * @param {unknown} raw - Stored configuration (may be missing in older presets)
 */
export function normalizeProfilesConfig(raw) {
    const config = createDefaultProfilesConfig();
    if (!isObject(raw)) return config;
    config.enabled = pickBoolean(raw.enabled, config.enabled);

    const memory = isObject(raw.memory) ? raw.memory : {};
    config.memory = {
        enabled: pickBoolean(memory.enabled, MEMORY_DEFAULTS.enabled),
        absentAfterTurns: pickPositiveInt(memory.absentAfterTurns, MEMORY_DEFAULTS.absentAfterTurns),
        maxSegmentTurns: pickPositiveInt(memory.maxSegmentTurns, MEMORY_DEFAULTS.maxSegmentTurns),
        maxChars: pickPositiveInt(memory.maxChars, MEMORY_DEFAULTS.maxChars),
        injectLast: pickPositiveInt(memory.injectLast, MEMORY_DEFAULTS.injectLast),
    };

    const locations = isObject(raw.locations) ? raw.locations : {};
    config.locations = {
        enabled: pickBoolean(locations.enabled, LOCATION_DEFAULTS.enabled),
        hintEveryTurns: pickPositiveInt(locations.hintEveryTurns, LOCATION_DEFAULTS.hintEveryTurns),
    };
    return config;
}

function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function pickBoolean(value, fallback) {
    return typeof value === 'boolean' ? value : fallback;
}

function pickPositiveInt(value, fallback) {
    return Number.isInteger(value) && value > 0 ? value : fallback;
}
