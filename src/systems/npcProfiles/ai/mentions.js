/**
 * NPC Profiles — which absent NPCs are mentioned in recent messages (spec §9): the current name or a former name occurs
 * as a whole word (case-insensitive, Unicode letters/digits as word characters, so "Ann" does not match "Anna").
 */

const MIN_NAME_LENGTH = 2;

/** @returns {boolean} `name` occurs as a whole word in `text`. */
export function nameMentioned(text, name) {
    if (typeof text !== 'string' || typeof name !== 'string') return false;
    const trimmed = name.trim();
    if (trimmed.length < MIN_NAME_LENGTH) return false;
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu').test(text);
}

/**
 * @param {object[]} profiles - Candidates (e.g. the absent NPCs)
 * @param {string[]} texts - Message texts to search
 * @returns {object[]} Profiles whose name or a former name is mentioned, in profile order
 */
export function findMentionedProfiles(profiles, texts) {
    const haystack = texts.filter(t => typeof t === 'string' && t !== '');
    if (haystack.length === 0) return [];
    return profiles.filter(profile => [profile.name, ...(profile.formerNames ?? [])]
        .some(name => haystack.some(text => nameMentioned(text, name))));
}
