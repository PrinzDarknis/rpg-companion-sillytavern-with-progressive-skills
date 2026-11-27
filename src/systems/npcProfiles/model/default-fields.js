/**
 * NPC Profiles — default profile fields (spec §7). They are tracked for every NPC; the ones not defined in the
 * preset's `presentCharacters.customFields` are hidden in the panel. `description` is the instruction to the model.
 */
export const DEFAULT_PROFILE_FIELDS = Object.freeze([
    Object.freeze({ id: 'appearance', name: 'Appearance', description: 'Visible physical appearance (clothing, hair, notable features)' }),
    Object.freeze({ id: 'demeanor', name: 'Demeanor', description: 'Observable demeanor or emotional state' }),
    Object.freeze({ id: 'personality', name: 'Personality', description: 'Core personality traits, values and motivations' }),
    Object.freeze({ id: 'quirks', name: 'Quirks', description: 'Habits, mannerisms, speech patterns or other small peculiarities' }),
    Object.freeze({ id: 'specials', name: 'Specials', description: 'Unique traits such as supernatural abilities, special skills or other distinguishing properties' }),
]);
