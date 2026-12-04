/**
 * NPC Profiles — host integration (thin adapters used by the generation code).
 */
export { getProfilesConfig, isNpcProfilesActive, isNpcLocationsActive, getNpcSchema } from './active.js';
export { getNpcCharactersInstruction, getNpcProfileRules, getNpcLocationRules, getNpcPreviousCharacters } from './prompt.js';
export { processNpcTrackerResponse } from './tracker-update.js';
export { getNpcContextBlock } from './context.js';
export { generationBaseIndex } from './generation-base.js';
export { collectNpcMemoryJobs, runNpcMemoryJobs, createNpcMemoryNow } from './memory.js';
export {
    getNpcProfileAvatar, resolveNpcPortrait, storeNpcAvatarImage, bindNpcProfileAvatar, uploadNpcAvatar, adoptNpcAvatars,
    resolveProfilePortrait, uploadNpcAvatarForProfile, removeNpcProfileAvatar, applyGeneratedNpcAvatar,
    deleteGeneratedAvatarFile,
} from './avatars.js';
export { getNpcWindowState, canStoreNpcActions, saveNpcActions } from './actions.js';
export { refreshNpcCharacterThoughts } from './display.js';
export { handleNpcPanelEdit, handleNpcPanelRemove, handleNpcPanelAdd } from './panel.js';
