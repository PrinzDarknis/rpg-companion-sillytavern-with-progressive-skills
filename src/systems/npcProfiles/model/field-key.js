/**
 * NPC Profiles — field keys. Same rule as `toSnakeCase` in src/utils/presentCharacters.js (the key the existing
 * prompt uses under `details`); copied here so the model stays free of host imports.
 */

/** @param {string} name - Field display name @returns {string} snake_case key (Unicode letters/digits kept) */
export function fieldKey(name) {
    return String(name ?? '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '_')
        .replace(/^_+|_+$/g, '');
}
