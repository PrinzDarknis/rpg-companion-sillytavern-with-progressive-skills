/**
 * NPC Profiles — simple value checks for model output and user input (plan decision: users are trusted, models
 * hallucinate — so only types, ids and ranges are checked).
 */
import { NPC_ID_PREFIX, STAT_MAX, STAT_MIN } from './constants.js';

const NPC_ID = new RegExp(`^${NPC_ID_PREFIX}[1-9]\\d*$`);

/** True for well-formed NPC ids (`npc_1`, `npc_12`, …). */
export function isNpcId(value) {
    return typeof value === 'string' && NPC_ID.test(value);
}

/** Trimmed text, or null for non-strings and empty text (an empty value never clears a field). */
export function sanitizeText(value) {
    if (typeof value !== 'string') return null;
    const text = value.trim();
    return text === '' ? null : text;
}

/**
 * Stat value as an integer in [STAT_MIN, STAT_MAX]: numbers and numeric strings are rounded and clamped
 * (the existing manual stat edit clamps the same way); anything else → null.
 */
export function sanitizeStatValue(value) {
    const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
    if (typeof number !== 'number' || !Number.isFinite(number)) return null;
    return Math.min(STAT_MAX, Math.max(STAT_MIN, Math.round(number)));
}
