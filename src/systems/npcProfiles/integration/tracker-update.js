/**
 * NPC Profiles — processing the `characters` part of a tracker response (separate/external mode, `updateRPGData`):
 * map it onto the profiles, store the turn's delta on the message swipe and return the rebuilt display array that
 * the existing code stores as `characterThoughts`, renders and commits.
 */
import { getSwipeData } from '../../../core/persistence.js';
import { combineWithSeed, mapCharactersToAnalysis, rebuildCharacters, seedFromCharacters } from '../ai/index.js';
import { readLocationName } from '../locations/index.js';
import { deriveNpcState, getNpcPayload, isAssistantMessage, saveNpcTurn } from '../store/index.js';
import { getNpcSchema, getProfilesConfig, isNpcLocationsActive, isNpcProfilesActive } from './active.js';

/**
 * @param {object[]} chat
 * @param {number} messageIndex - Assistant message receiving the tracker data
 * @param {string|object[]} charactersJson - Parsed `characterThoughts` (JSON string of the characters array)
 * @param {string|object|null} [infoBox] - Parsed `infoBox` of the same response (location register, spec §12)
 * @returns {string|null} Rebuilt `characterThoughts` JSON, or null → keep the response as it is (feature inactive,
 *   no assistant message, no characters array)
 */
export function processNpcTrackerResponse(chat, messageIndex, charactersJson, infoBox = null) {
    if (!isNpcProfilesActive() || !isAssistantMessage(chat?.[messageIndex])) return null;
    const characters = parseCharacters(charactersJson);
    if (!characters) return null;

    const schema = getNpcSchema();
    let base = deriveNpcState(chat, messageIndex);
    let seed = null;
    if (!hasNpcData(chat, messageIndex)) {
        const previous = parseCharacters(previousCharactersJson(chat, messageIndex));
        if (previous && previous.length > 0) {
            ({ seed, state: base } = seedFromCharacters(previous, base, schema, messageIndex));
        }
    }

    const mapped = mapCharactersToAnalysis(characters, base, schema);
    const analysis = seed ? combineWithSeed(seed, mapped.analysis) : mapped.analysis;
    const location = isNpcLocationsActive() ? readLocationName(infoBox) : null;
    if (location) analysis.location = location;
    const saved = saveNpcTurn(chat, messageIndex, getProfilesConfig(), analysis);
    if (!saved) return null;
    if (mapped.rejected.length > 0) console.debug('[RPG Companion] NPC profiles: ignored model values', mapped.rejected);
    return JSON.stringify(rebuildCharacters(saved.state, schema, mapped));
}

function hasNpcData(chat, messageIndex) {
    for (let i = 0; i < messageIndex; i++) if (getNpcPayload(chat[i])) return true;
    return false;
}

function previousCharactersJson(chat, messageIndex) {
    for (let i = messageIndex - 1; i >= 0; i--) {
        const message = chat[i];
        if (!isAssistantMessage(message)) continue;
        const data = getSwipeData(message, message.swipe_id ?? 0);
        if (data?.characterThoughts) return data.characterThoughts;
    }
    return null;
}

function parseCharacters(value) {
    if (!value) return null;
    try {
        const parsed = typeof value === 'string' ? JSON.parse(value) : value;
        if (Array.isArray(parsed)) return parsed;
        if (Array.isArray(parsed?.characters)) return parsed.characters;
    } catch {
        // legacy text format → baseline behaviour
    }
    return null;
}
