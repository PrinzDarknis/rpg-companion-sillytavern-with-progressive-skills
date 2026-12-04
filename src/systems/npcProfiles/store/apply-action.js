/**
 * NPC Profiles — applying one stored user action (see ACTION_TYPES) to a state.
 * Actions referring to unknown NPCs/locations leave the state unchanged (`changed: false`).
 */
import {
    createProfile, findLocationByName, mergeLocations, mergeProfiles, removeNpcFromLocation, renameLocation,
    renameProfile, replaceNpcInLocation, reserveNpcId,
} from '../model/index.js';
import { applyStoredUpdate, mapProfile } from './apply-analysis.js';
import { ACTION_TYPES } from './constants.js';

/**
 * @param {object} state
 * @param {object} action
 * @param {number} turn - Index of the message carrying the action
 * @returns {{ state: object, changed: boolean }}
 */
export function applyUserAction(state, action, turn) {
    const next = reduce(state, action ?? {}, turn);
    return { state: next, changed: next !== state };
}

function reduce(state, action, turn) {
    const has = id => state.profiles.some(p => p.id === id);
    switch (action.type) {
        case ACTION_TYPES.CREATE: {
            if (!action.id || has(action.id) || typeof action.name !== 'string' || action.name.trim() === '') return state;
            const next = reserveNpcId(state, action.id);
            const profile = { ...createProfile({ id: action.id, name: action.name, emoji: action.emoji, turn }), segmentStartTurn: null };
            return { ...next, profiles: [...next.profiles, profile] };
        }
        case ACTION_TYPES.UPDATE:
            return has(action.id) ? mapProfile(state, action.id, p => applyStoredUpdate(p, action)) : state;
        case ACTION_TYPES.RENAME:
            return has(action.id) ? mapProfile(state, action.id, p => renameProfile(p, action.name)) : state;
        case ACTION_TYPES.SET_AVATAR:
            return has(action.id) ? mapProfile(state, action.id, p => ({ ...p, avatar: action.avatar ?? null })) : state;
        case ACTION_TYPES.DELETE:
            if (!has(action.id)) return state;
            return {
                ...state,
                profiles: state.profiles.filter(p => p.id !== action.id),
                presentIds: state.presentIds.filter(id => id !== action.id),
                locations: state.locations.map(l => removeNpcFromLocation(l, action.id)),
            };
        case ACTION_TYPES.MERGE: {
            const { targetId, sourceId } = action;
            if (targetId === sourceId || !has(targetId) || !has(sourceId)) return state;
            const source = state.profiles.find(p => p.id === sourceId);
            const merged = mapProfile(state, targetId, target => mergeProfiles(target, source));
            const presentIds = [...new Set(state.presentIds.map(id => (id === sourceId ? targetId : id)))];
            return {
                ...merged,
                profiles: merged.profiles.filter(p => p.id !== sourceId),
                presentIds,
                locations: state.locations.map(l => replaceNpcInLocation(l, sourceId, targetId)),
            };
        }
        case ACTION_TYPES.EDIT_MEMORY:
            return editMemory(state, action, memories => {
                const text = typeof action.text === 'string' ? action.text.trim() : '';
                if (text === '') return null;
                return memories.map((m, i) => (i === action.index ? { ...m, text } : m));
            });
        case ACTION_TYPES.DELETE_MEMORY:
            return editMemory(state, action, memories => memories.filter((_, i) => i !== action.index));
        case ACTION_TYPES.RENAME_LOCATION: {
            const location = findLocationByName(state.locations, action.name);
            if (!location || typeof action.newName !== 'string' || action.newName.trim() === '') return state;
            return { ...state, locations: state.locations.map(l => (l === location ? renameLocation(l, action.newName) : l)) };
        }
        case ACTION_TYPES.MERGE_LOCATIONS: {
            const target = findLocationByName(state.locations, action.targetName);
            const source = findLocationByName(state.locations, action.sourceName);
            if (!target || !source || target === source) return state;
            return {
                ...state,
                locations: state.locations.filter(l => l !== source).map(l => (l === target ? mergeLocations(target, source) : l)),
            };
        }
        case ACTION_TYPES.PRESENCE:
            return has(action.id) && typeof action.present === 'boolean' ? setPresence(state, action.id, action.present, turn) : state;
        default:
            return state;
    }
}

/**
 * Adds an NPC to the scene (seen at `turn`, a new appearance segment unless one is open) or removes it (the segment
 * stays open, so the absence trigger creates its memory later). No change → the same state.
 */
function setPresence(state, id, present, turn) {
    const isPresent = state.presentIds.includes(id);
    if (present === isPresent) return state;
    if (!present) return { ...state, presentIds: state.presentIds.filter(other => other !== id) };
    const next = mapProfile(state, id, p => ({
        ...p,
        lastSeenTurn: Math.max(p.lastSeenTurn, turn),
        segmentStartTurn: p.segmentStartTurn ?? turn,
    }));
    return { ...next, presentIds: [...state.presentIds, id] };
}

function editMemory(state, action, fn) {
    const profile = state.profiles.find(p => p.id === action.id);
    if (!profile || !Number.isInteger(action.index) || action.index < 0 || action.index >= profile.memories.length) return state;
    const memories = fn(profile.memories);
    return memories ? mapProfile(state, action.id, p => ({ ...p, memories })) : state;
}
