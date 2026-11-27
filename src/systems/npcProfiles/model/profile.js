/**
 * NPC Profiles — one NPC's profile (spec §6.1). All functions return new objects; inputs are not mutated.
 *
 * Profile = { id, name, formerNames: string[], emoji,
 *             fields: { <fieldId>: string }, stats: { <statId>: 0..100 }, relationship: string|null,
 *             avatar: string|null, memories: Memory[],
 *             firstSeenTurn, lastSeenTurn, segmentStartTurn: number|null }
 * Memory  = { text, timeFrom, timeTo, fromTurn, toTurn }
 * A "turn" is the index of an assistant message with a tracker update.
 */
import { namesEqual } from './names.js';
import { sanitizeStatValue, sanitizeText } from './validation.js';

/**
 * @param {{ id: string, name: string, emoji?: string, turn: number }} init
 * @returns {object} A new profile, present from `turn` on (open appearance segment)
 */
export function createProfile({ id, name, emoji = '', turn }) {
    return {
        id,
        name: String(name ?? '').trim(),
        formerNames: [],
        emoji: typeof emoji === 'string' ? emoji : '',
        fields: {},
        stats: {},
        relationship: null,
        avatar: null,
        memories: [],
        firstSeenTurn: turn,
        lastSeenTurn: turn,
        segmentStartTurn: turn,
    };
}

/**
 * Renames a profile. The old name becomes a former name (used for re-identification); a former name equal to the
 * new name is dropped. A change of case/whitespace only updates the spelling.
 */
export function renameProfile(profile, newName) {
    const name = String(newName ?? '').trim();
    if (name === '' || name === profile.name) return profile;
    if (namesEqual(name, profile.name)) return { ...profile, name };
    const formerNames = uniqueNames([...profile.formerNames, profile.name]).filter(former => !namesEqual(former, name));
    return { ...profile, name, formerNames };
}

/**
 * Applies a (model or user) update. Only tracked field ids and known stat ids are accepted; empty or invalid values
 * are skipped. Fields and stats not in the update keep their values.
 * @param {object} profile
 * @param {{ emoji?: string, fields?: object, stats?: object, relationship?: string }} update
 * @param {{ fieldIds: Iterable<string>, statIds?: Iterable<string> }} allowed - statIds omitted → any stat id
 * @returns {{ profile: object, rejected: string[] }} rejected: `fields.<id>` / `stats.<id>` / `relationship` / `emoji`
 */
export function applyProfileUpdate(profile, update, { fieldIds, statIds } = {}) {
    const rejected = [];
    const next = { ...profile, fields: { ...profile.fields }, stats: { ...profile.stats } };
    const allowedFields = new Set(fieldIds ?? []);
    const allowedStats = statIds ? new Set(statIds) : null;

    if (update?.emoji !== undefined) {
        const emoji = sanitizeText(update.emoji);
        if (emoji === null) rejected.push('emoji');
        else next.emoji = emoji;
    }
    for (const [id, value] of Object.entries(isObject(update?.fields) ? update.fields : {})) {
        const text = sanitizeText(value);
        if (!allowedFields.has(id) || text === null) rejected.push(`fields.${id}`);
        else next.fields[id] = text;
    }
    for (const [id, value] of Object.entries(isObject(update?.stats) ? update.stats : {})) {
        const stat = sanitizeStatValue(value);
        if ((allowedStats && !allowedStats.has(id)) || stat === null) rejected.push(`stats.${id}`);
        else next.stats[id] = stat;
    }
    if (update?.relationship !== undefined) {
        const relationship = sanitizeText(update.relationship);
        if (relationship === null) rejected.push('relationship');
        else next.relationship = relationship;
    }
    return { profile: next, rejected };
}

/**
 * Merges `source` into `target` (NPC window, spec §14): the target keeps its id and name; the source's names become
 * former names; target values win, missing ones are filled from the source; memories of both in chronological order;
 * seen range covers both.
 */
export function mergeProfiles(target, source) {
    const formerNames = uniqueNames([...target.formerNames, source.name, ...source.formerNames])
        .filter(name => !namesEqual(name, target.name));
    const memories = [...target.memories, ...source.memories]
        .map((memory, index) => ({ memory, index }))
        .sort((a, b) => (a.memory.fromTurn - b.memory.fromTurn) || (a.index - b.index))
        .map(entry => entry.memory);
    return {
        ...target,
        formerNames,
        emoji: target.emoji || source.emoji,
        fields: { ...source.fields, ...target.fields },
        stats: { ...source.stats, ...target.stats },
        relationship: target.relationship ?? source.relationship,
        avatar: target.avatar ?? source.avatar,
        memories,
        firstSeenTurn: Math.min(target.firstSeenTurn, source.firstSeenTurn),
        lastSeenTurn: Math.max(target.lastSeenTurn, source.lastSeenTurn),
        segmentStartTurn: target.segmentStartTurn ?? source.segmentStartTurn,
    };
}

function uniqueNames(names) {
    const result = [];
    for (const name of names) {
        if (typeof name !== 'string' || name.trim() === '') continue;
        if (!result.some(existing => namesEqual(existing, name))) result.push(name.trim());
    }
    return result;
}

function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}
