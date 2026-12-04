/**
 * NPC Profiles — default (English) texts of the NPC window. The UI looks up `npcWindow.<key>` in the locale files
 * first and falls back to these. Placeholders: `{name}`.
 */
export const NPC_WINDOW_TEXTS = Object.freeze({
    title: 'NPCs of this chat',
    count: '{count} NPCs',
    close: 'Close',
    back: 'Back',
    locations: 'Locations',
    present: 'present',
    lastSeen: 'last seen: message #{turn}',
    noNpcs: 'No NPCs in this chat yet.',
    noTarget: 'Changes need an assistant message in the chat.',
    name: 'Name',
    emoji: 'Emoji',
    formerNames: 'Former names',
    profile: 'Profile',
    hiddenField: 'hidden in the panel',
    untrackedField: 'not tracked by the preset',
    stats: 'Stats',
    relationship: 'Relationship',
    save: 'Save',
    saved: 'Saved.',
    nothingChanged: 'Nothing changed.',
    emptyIgnored: 'Empty values do not clear a field and were ignored.',
    saveFailed: 'The change could not be saved.',
    avatar: 'Avatar',
    upload: 'Upload',
    removeAvatar: 'Remove',
    regenerate: 'Regenerate',
    confirmRemoveAvatar: 'Remove the avatar of "{name}"? The name-based avatar of this name is removed as well.',
    regenerateFailed: 'The avatar of "{name}" could not be generated.',
    memories: 'Memories',
    noMemories: 'No memories yet.',
    createMemory: 'Create memory now',
    createMemoryTitle: 'Summarise the current appearance of this NPC into a memory',
    noSegment: '"{name}" has nothing new to remember.',
    memoryCreated: 'Memory of "{name}" created.',
    busyGenerating: 'Please wait until the current generation has finished.',
    saveMemory: 'Save',
    deleteMemory: 'Delete',
    confirmDeleteMemory: 'Delete this memory of "{name}"?',
    locationsOfNpc: 'Locations',
    merge: 'Merge',
    mergeHint: 'Merge another NPC into this one (this NPC keeps its id and name)',
    mergeSelect: 'Choose an NPC…',
    confirmMerge: '"{source}" will be merged into "{name}": names, memories and locations are combined, empty values filled in. "{source}" is removed. Continue?',
    deleteNpc: 'Delete NPC',
    confirmDelete: 'Delete "{name}" with all its memories? This cannot be undone (except by swiping the message).',
    noLocations: 'No locations recorded yet.',
    currentLocation: 'current',
    npcsHere: 'NPCs met here',
    rename: 'Rename',
    mergeLocationHint: 'Merge another location into this one',
    confirmMergeLocation: '"{source}" will be merged into "{name}". Continue?',
});

/**
 * @param {string} template
 * @param {object} [values]
 * @returns {string} The template with `{key}` replaced by the values
 */
export function formatWindowText(template, values = {}) {
    return String(template ?? '').replace(/\{(\w+)\}/g, (match, key) => (values[key] !== undefined ? String(values[key]) : match));
}
