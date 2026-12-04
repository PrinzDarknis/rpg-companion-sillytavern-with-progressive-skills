/**
 * NPC Profiles — reading one entry of the model's `characters` array. Tolerant of the shapes the existing parser and
 * edits produce: `details` keys as display names or snake_case, values as text or `{ value }`, stats as an array
 * `[{name, value}]` or an object `{Name: value}`, relationship as `{status}` or text, thoughts as `{content}` or text
 * (also misplaced inside `details`, as a real model did).
 */
import { fieldKey, sanitizeStatValue, sanitizeText } from '../model/index.js';
import { findStatDef } from './schema.js';

export function entryName(entry) {
    return sanitizeText(entry?.name);
}

export function entryEmoji(entry) {
    return sanitizeText(entry?.emoji);
}

/** @returns {boolean} The entry is marked as leaving the scene. */
export function entryLeft(entry) {
    return entry?.left === true || entry?.left === 'true';
}

/** @returns {{ fields: object, rejected: string[] }} Tracked fields by id (unknown keys rejected). */
export function entryFields(entry, schema) {
    const allowed = new Set(schema.trackedFields.map(f => f.id));
    const fields = {};
    const rejected = [];
    for (const [key, raw] of Object.entries(isObject(entry?.details) ? entry.details : {})) {
        const id = fieldKey(key);
        const value = sanitizeText(unwrap(raw));
        if (id === 'thoughts' && !allowed.has(id)) continue; // misplaced thoughts, read by entryThoughts
        if (!allowed.has(id)) rejected.push(`fields.${key}`);
        else if (value !== null) fields[id] = value;
    }
    return { fields, rejected };
}

/** @returns {{ stats: object, rejected: string[] }} Stat values by stat id (unknown stats rejected). */
export function entryStats(entry, schema) {
    const pairs = Array.isArray(entry?.stats)
        ? entry.stats.map(s => [s?.name, s?.value])
        : Object.entries(isObject(entry?.stats) ? entry.stats : {});
    const stats = {};
    const rejected = [];
    for (const [name, raw] of pairs) {
        const def = findStatDef(schema, name);
        const value = sanitizeStatValue(unwrap(raw));
        if (!def || value === null) rejected.push(`stats.${name}`);
        else stats[def.id] = value;
    }
    return { stats, rejected };
}

export function entryRelationship(entry) {
    const raw = entry?.relationship ?? entry?.Relationship;
    return sanitizeText(isObject(raw) ? unwrap(raw.status) : unwrap(raw));
}

export function entryThoughts(entry) {
    const raw = entry?.thoughts ?? (isObject(entry?.details) ? entry.details.thoughts ?? entry.details.Thoughts : undefined);
    return sanitizeText(isObject(raw) ? unwrap(raw.content) : unwrap(raw));
}

function unwrap(value) {
    return isObject(value) && 'value' in value ? value.value : value;
}

function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}
