/**
 * NPC Profiles — what the tracker contract covers, derived from the active preset's `trackerConfig.presentCharacters`
 * (spec §7, §8). One object passed to the prompt builders, the response mapper and the rebuild.
 */
import { fieldKey, namesEqual, resolveTrackedFields } from '../model/index.js';

/**
 * @param {object} [presentCharactersConfig] - `trackerConfig.presentCharacters`
 * @returns {{ trackedFields: object[], statDefs: {id: string, name: string}[], relationshipsEnabled: boolean,
 *   relationshipOptions: string[], thoughtsEnabled: boolean, thoughtsDescription: string }}
 */
export function buildNpcSchema(presentCharactersConfig) {
    const config = presentCharactersConfig ?? {};
    const stats = config.characterStats?.enabled
        ? (config.characterStats.customStats ?? []).filter(s => s && s.enabled && typeof s.name === 'string' && s.name.trim() !== '')
        : [];
    return {
        trackedFields: resolveTrackedFields(config),
        statDefs: stats.map(s => ({ id: typeof s.id === 'string' && s.id !== '' ? s.id : fieldKey(s.name), name: s.name })),
        relationshipsEnabled: config.relationships?.enabled !== false,
        relationshipOptions: Array.isArray(config.relationshipFields) ? config.relationshipFields : [],
        thoughtsEnabled: config.thoughts?.enabled === true,
        thoughtsDescription: config.thoughts?.description || 'Internal monologue',
    };
}

/** @returns {object|null} The stat definition for a name from the model (display name or id). */
export function findStatDef(schema, name) {
    if (typeof name !== 'string') return null;
    return schema.statDefs.find(def => namesEqual(def.name, name) || def.id === name || def.id === fieldKey(name)) ?? null;
}
