/**
 * NPC Profiles — applying the tracker-update part of a payload (`payload.analysis`) to a state.
 *
 * Values were validated when the delta was created (N03), so replay applies them as stored — a later preset switch
 * must not drop stored data. Order: created → renamed → updates → presence (present, left) → location (register).
 */
import { applyProfileUpdate, createProfile, renameProfile, reserveNpcId } from '../model/index.js';
import { applyLocationVisit } from './apply-location.js';

/**
 * @param {object} state - Derived state before this turn
 * @param {object|null} analysis - See swipe-payload.js
 * @param {number} turn - Index of the message carrying the payload
 * @returns {object} New state
 */
export function applyAnalysis(state, analysis, turn) {
    if (!analysis) return state;
    let next = { ...state, profiles: [...state.profiles] };

    for (const created of list(analysis.created)) {
        if (!created?.id || next.profiles.some(p => p.id === created.id)) continue;
        next = reserveNpcId(next, created.id);
        next.profiles.push(createProfile({ id: created.id, name: created.name, emoji: created.emoji, turn }));
    }
    for (const renamed of list(analysis.renamed)) {
        next = mapProfile(next, renamed?.id, profile => renameProfile(profile, renamed.name));
    }
    for (const update of list(analysis.updates)) {
        next = mapProfile(next, update?.id, profile => applyStoredUpdate(profile, update));
    }
    if (Array.isArray(analysis.present) || Array.isArray(analysis.left)) {
        next = applyPresence(next, list(analysis.present), list(analysis.left), turn);
    }
    if (typeof analysis.location === 'string') {
        const known = new Set(next.profiles.map(p => p.id));
        const met = [...new Set([...next.presentIds, ...list(analysis.left).filter(id => known.has(id))])];
        next = applyLocationVisit(next, analysis.location, met, turn);
    }
    return next;
}

/** Applies a stored field/stat/relationship/emoji update (keys as stored). */
export function applyStoredUpdate(profile, update) {
    const fieldIds = Object.keys(update?.fields ?? {});
    return applyProfileUpdate(profile, update, { fieldIds }).profile;
}

/**
 * Sets the scene: `present` minus `left`. NPCs (re)appearing get a new appearance segment; present NPCs are marked as
 * seen at `turn`. An NPC disappearing whose segment holds nothing after its last memory (intermediate memory on its
 * last present turn) gets its segment closed — there is nothing left to remember. Unknown ids are ignored.
 */
export function applyPresence(state, present, left, turn) {
    const known = new Set(state.profiles.map(p => p.id));
    const leaving = new Set(left);
    const presentIds = [...new Set(present)].filter(id => known.has(id) && !leaving.has(id));
    const before = new Set(state.presentIds ?? []);
    const seen = new Set([...presentIds, ...left.filter(id => known.has(id))]);
    const profiles = state.profiles.map(profile => {
        if (!seen.has(profile.id)) {
            const covered = profile.segmentStartTurn !== null && before.has(profile.id)
                && (profile.memories.at(-1)?.toTurn ?? -1) >= profile.lastSeenTurn;
            return covered ? { ...profile, segmentStartTurn: null } : profile;
        }
        const reappears = !before.has(profile.id) && profile.segmentStartTurn === null;
        return {
            ...profile,
            lastSeenTurn: Math.max(profile.lastSeenTurn, turn),
            segmentStartTurn: reappears ? turn : profile.segmentStartTurn,
        };
    });
    return { ...state, profiles, presentIds };
}

/** Replaces the profile with `id` by `fn(profile)`; unknown ids leave the state unchanged. */
export function mapProfile(state, id, fn) {
    const index = state.profiles.findIndex(p => p.id === id);
    if (index === -1) return state;
    const profiles = [...state.profiles];
    profiles[index] = fn(profiles[index]);
    return { ...state, profiles };
}

function list(value) {
    return Array.isArray(value) ? value : [];
}
