/**
 * NPC Profiles — inline edits of the Present Characters panel mapped onto the profiles (while the feature is active).
 * The panel identifies a card by its displayed name and an edited field by its display name (`name`, `emoji`,
 * `Relationship`, a stat name, a custom field name). Thoughts are per turn (not part of the profile) and stay with the
 * baseline edit, as do names without a profile.
 */
import { findProfileForName } from '../avatars/index.js';
import { fieldKey, namesEqual } from '../model/index.js';
import { buildDetailActions } from './detail-edits.js';

/**
 * Profile of a displayed card: a present NPC with this name first, else the profile shown under the name.
 * @returns {object|null}
 */
export function findPanelProfile(state, characterName) {
    const present = (state?.presentIds ?? [])
        .map(id => state.profiles.find(p => p.id === id))
        .filter(Boolean);
    return present.find(p => namesEqual(p.name, characterName)) ?? findProfileForName(state?.profiles, characterName);
}

/**
 * @param {{ state: object, schema: object, characterName: string, field: string, value: string,
 *   relationshipEmojis?: object, thoughtsName?: string }} input
 * @returns {{ handled: false } | { handled: true, profile: object, actions: object[] }}
 *   handled false → the baseline edit applies; actions empty → nothing changed (or an ignored empty value)
 */
export function mapPanelEdit({ state, schema, characterName, field, value, relationshipEmojis = {}, thoughtsName = 'Thoughts' }) {
    if (typeof field !== 'string' || field === '') return { handled: false };
    if (field.toLowerCase() === 'thoughts' || field === thoughtsName) return { handled: false };
    const profile = findPanelProfile(state, characterName);
    if (!profile) return { handled: false };

    const text = typeof value === 'string' ? value : String(value ?? '');
    let draft = null;
    if (field === 'name') {
        draft = { name: text };
    } else if (field === 'emoji') {
        draft = { emoji: text };
    } else if (field === 'Relationship') {
        draft = { relationship: relationshipName(text, relationshipEmojis) };
    } else {
        const stat = schema.statDefs.find(def => def.name === field)
            ?? schema.statDefs.find(def => namesEqual(def.name, field) || def.id === fieldKey(field));
        const tracked = schema.trackedFields.find(f => f.name === field)
            ?? schema.trackedFields.find(f => f.id === fieldKey(field));
        if (stat) draft = { stats: { [stat.id]: text.replace('%', '').trim() } };
        else if (tracked) draft = { fields: { [tracked.id]: text } };
    }
    if (!draft) return { handled: false };
    return { handled: true, profile, actions: buildDetailActions(profile, draft).actions };
}

/** Relationship emoji → its name; a text matching a configured name (any case) → that name. */
function relationshipName(value, relationshipEmojis) {
    const text = value.trim();
    for (const [name, emoji] of Object.entries(relationshipEmojis ?? {})) {
        if (emoji === text) return name;
    }
    return Object.keys(relationshipEmojis ?? {}).find(name => name.toLowerCase() === text.toLowerCase()) ?? text;
}
