/**
 * NPC Profiles — the Present Characters display after a user action: `characterThoughts` is rebuilt from the current
 * profiles (present NPCs, display order and this turn's thoughts kept) and written where the baseline panel edits
 * write it (last generated + committed data, tracker data of the latest assistant message's selected swipe). The
 * caller re-renders the panel.
 */
import { chat } from '../../../../../../../../script.js';
import { committedTrackerData, lastGeneratedData } from '../../../core/state.js';
import { setMessageSwipeTrackerField } from '../../../core/persistence.js';
import { namesEqual } from '../model/index.js';
import { rebuildCharacters } from '../ai/index.js';
import { getCurrentNpcState, getSelectedSwipeId, isAssistantMessage } from '../store/index.js';
import { getNpcSchema, isNpcProfilesActive } from './active.js';

/**
 * @returns {string|null} The rebuilt `characterThoughts` JSON, or null while inactive (nothing written)
 */
export function refreshNpcCharacterThoughts() {
    if (!isNpcProfilesActive() || !Array.isArray(chat)) return null;
    const state = getCurrentNpcState(chat);
    const shown = parseShown(lastGeneratedData.characterThoughts);
    const idOf = character => character?.id
        ?? state.profiles.find(p => namesEqual(p.name, character?.name))?.id;
    const order = shown.map(idOf).filter(Boolean);
    const thoughtsById = {};
    for (const character of shown) {
        const id = idOf(character);
        if (id && character.thoughts?.content !== undefined) thoughtsById[id] = character.thoughts.content;
    }
    const json = JSON.stringify(rebuildCharacters(state, getNpcSchema(), { order, thoughtsById }), null, 2);
    lastGeneratedData.characterThoughts = json;
    committedTrackerData.characterThoughts = json;

    const index = chat.findLastIndex(isAssistantMessage);
    const message = chat[index];
    const swipeId = getSelectedSwipeId(message);
    if (message?.extra?.rpg_companion_swipes?.[swipeId]) {
        setMessageSwipeTrackerField(message, swipeId, 'characterThoughts', json);
    }
    return json;
}

function parseShown(value) {
    if (!value) return [];
    try {
        const parsed = typeof value === 'string' ? JSON.parse(value) : value;
        if (Array.isArray(parsed)) return parsed;
        if (Array.isArray(parsed?.characters)) return parsed.characters;
    } catch {
        // text format: nothing to keep
    }
    return [];
}
