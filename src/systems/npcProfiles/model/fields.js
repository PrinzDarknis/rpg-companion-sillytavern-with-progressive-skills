/**
 * NPC Profiles — the set of tracked profile fields (spec §7): the preset's `presentCharacters.customFields` merged
 * with the default profile fields.
 *
 * - Enabled preset fields are tracked and visible, in preset order. Their key is `fieldKey(name)` — the key the
 *   existing prompt writes under `details`.
 * - A preset field overrides a default field when its `fieldKey(name)` or its stored `id` equals the default's id
 *   (the editor's `id` and the name key can differ, KNOWN-ISSUES §3).
 * - A disabled preset field is not tracked, and neither is the default it overrides.
 * - Default fields that are not overridden are tracked but hidden (`visible: false`).
 */
import { DEFAULT_PROFILE_FIELDS } from './default-fields.js';
import { fieldKey } from './field-key.js';

/**
 * @param {object} [presentCharactersConfig] - `trackerConfig.presentCharacters`
 * @returns {{ id: string, name: string, description: string, visible: boolean, source: 'preset'|'default' }[]}
 */
export function resolveTrackedFields(presentCharactersConfig) {
    const presetFields = Array.isArray(presentCharactersConfig?.customFields)
        ? presentCharactersConfig.customFields.filter(f => f && typeof f.name === 'string' && fieldKey(f.name) !== '')
        : [];

    const overridden = new Set();
    for (const field of presetFields) {
        overridden.add(fieldKey(field.name));
        if (typeof field.id === 'string') overridden.add(field.id);
    }

    const tracked = [];
    const usedIds = new Set();
    for (const field of presetFields) {
        const id = fieldKey(field.name);
        if (field.enabled === false || usedIds.has(id)) continue;
        usedIds.add(id);
        tracked.push({
            id,
            name: field.name,
            description: typeof field.description === 'string' ? field.description : '',
            visible: true,
            source: 'preset',
        });
    }
    for (const field of DEFAULT_PROFILE_FIELDS) {
        if (overridden.has(field.id) || usedIds.has(field.id)) continue;
        usedIds.add(field.id);
        tracked.push({ id: field.id, name: field.name, description: field.description, visible: false, source: 'default' });
    }
    return tracked;
}
