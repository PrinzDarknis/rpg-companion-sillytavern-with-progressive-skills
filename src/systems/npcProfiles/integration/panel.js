/**
 * NPC Profiles — inline edits of the Present Characters panel (`src/systems/rendering/thoughts.js`) while the feature
 * is active and the chat has profiles: edits of name, emoji, fields, stats and relationship, "Add character" and the
 * remove button (× = the NPC leaves the scene, its profile stays) become user actions; then `characterThoughts` is
 * rebuilt. Thoughts and characters without a profile keep the baseline edit (`handled: false`).
 */
import { extensionSettings } from '../../../core/state.js';
import { ACTION_TYPES } from '../store/index.js';
import { findPanelProfile, mapPanelEdit } from '../window/index.js';
import { getNpcSchema, isNpcProfilesActive } from './active.js';
import { getNpcWindowState, saveNpcActions } from './actions.js';
import { refreshNpcCharacterThoughts } from './display.js';

const NEW_CHARACTER = { name: 'New Character', emoji: '👤', stat: 100, relationship: 'Neutral' };

/** @returns {object|null} State while panel edits go to the profiles, else null (baseline edit). */
function profileState() {
    if (!isNpcProfilesActive()) return null;
    const state = getNpcWindowState();
    return state.profiles.length > 0 ? state : null;
}

/**
 * @param {string} characterName - Displayed name of the card
 * @param {string} field - Edited field (display name)
 * @param {string} value
 * @returns {{ handled: boolean, changed?: boolean }}
 */
export function handleNpcPanelEdit(characterName, field, value) {
    const state = profileState();
    if (!state) return { handled: false };
    const presentConfig = extensionSettings.trackerConfig?.presentCharacters;
    const mapped = mapPanelEdit({
        state, schema: getNpcSchema(), characterName, field, value,
        relationshipEmojis: presentConfig?.relationshipEmojis ?? {},
        thoughtsName: presentConfig?.thoughts?.name || 'Thoughts',
    });
    if (!mapped.handled) return { handled: false };
    const changed = mapped.actions.length > 0 && saveNpcActions(mapped.actions).stored.length > 0;
    refreshNpcCharacterThoughts();
    return { handled: true, changed };
}

/**
 * Remove button: the NPC leaves the scene (presence action); the profile stays (delete is in the NPC window).
 * @returns {{ handled: boolean, changed?: boolean }}
 */
export function handleNpcPanelRemove(characterName) {
    const state = profileState();
    const profile = state ? findPanelProfile(state, characterName) : null;
    if (!profile) return { handled: false };
    const changed = saveNpcActions([{ type: ACTION_TYPES.PRESENCE, id: profile.id, present: false }]).ok;
    refreshNpcCharacterThoughts();
    return { handled: true, changed };
}

/**
 * "Add character": a new profile in the scene with the baseline defaults (stats 100, relationship Neutral).
 * @returns {{ handled: boolean, changed?: boolean }}
 */
export function handleNpcPanelAdd() {
    if (!profileState()) return { handled: false };
    const schema = getNpcSchema();
    const created = saveNpcActions([{ type: ACTION_TYPES.CREATE, name: NEW_CHARACTER.name, emoji: NEW_CHARACTER.emoji }]);
    const id = created.stored[0]?.id;
    if (!id) return { handled: true, changed: false };
    const update = { type: ACTION_TYPES.UPDATE, id };
    if (schema.statDefs.length > 0) update.stats = Object.fromEntries(schema.statDefs.map(def => [def.id, NEW_CHARACTER.stat]));
    if (schema.relationshipsEnabled && schema.relationshipOptions.length > 0) update.relationship = NEW_CHARACTER.relationship;
    const actions = [{ type: ACTION_TYPES.PRESENCE, id, present: true }];
    if (update.stats || update.relationship) actions.push(update);
    saveNpcActions(actions);
    refreshNpcCharacterThoughts();
    return { handled: true, changed: true };
}
