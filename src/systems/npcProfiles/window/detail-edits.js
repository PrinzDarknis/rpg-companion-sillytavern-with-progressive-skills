/**
 * NPC Profiles window — turning the edited detail form into user actions: only real changes become actions (a blur or
 * save without change stores nothing). Empty values never clear a value (same rule as model updates); they are
 * reported as ignored.
 */
import { ACTION_TYPES } from '../store/index.js';
import { sanitizeStatValue, sanitizeText } from '../model/index.js';

/**
 * @param {object} profile - Current profile
 * @param {{ name?: string, emoji?: string, fields?: object, stats?: object, relationship?: string }} draft
 * @returns {{ actions: object[], ignored: string[] }} ignored: `name` / `emoji` / `fields.<id>` / `stats.<id>` /
 *   `relationship` left empty (or invalid) where a value is stored
 */
export function buildDetailActions(profile, draft) {
    const ignored = [];
    const update = {};

    const emoji = sanitizeText(draft?.emoji);
    if (emoji !== null && emoji !== profile.emoji) update.emoji = emoji;
    else if (emoji === null && draft?.emoji !== undefined && profile.emoji) ignored.push('emoji');

    for (const [id, value] of Object.entries(draft?.fields ?? {})) {
        const text = sanitizeText(value);
        if (text === null) {
            if (profile.fields[id] !== undefined) ignored.push(`fields.${id}`);
        } else if (text !== profile.fields[id]) {
            (update.fields ??= {})[id] = text;
        }
    }
    for (const [id, value] of Object.entries(draft?.stats ?? {})) {
        const stat = typeof value === 'string' && value.trim() === '' ? null : sanitizeStatValue(value);
        if (stat === null) {
            if (profile.stats[id] !== undefined) ignored.push(`stats.${id}`);
        } else if (stat !== profile.stats[id]) {
            (update.stats ??= {})[id] = stat;
        }
    }
    if (draft?.relationship !== undefined) {
        const relationship = sanitizeText(draft.relationship);
        if (relationship === null) {
            if (profile.relationship) ignored.push('relationship');
        } else if (relationship !== profile.relationship) {
            update.relationship = relationship;
        }
    }

    const actions = [];
    if (Object.keys(update).length > 0) actions.push({ type: ACTION_TYPES.UPDATE, id: profile.id, ...update });
    if (draft?.name !== undefined) {
        const name = sanitizeText(draft.name);
        if (name === null) ignored.push('name');
        else if (name !== profile.name) actions.push({ type: ACTION_TYPES.RENAME, id: profile.id, name });
    }
    return { actions, ignored };
}
