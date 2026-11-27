/**
 * NPC Profiles — host integration (thin adapters used by the generation code).
 */
export { getProfilesConfig, isNpcProfilesActive, getNpcSchema } from './active.js';
export { getNpcCharactersInstruction, getNpcProfileRules, getNpcPreviousCharacters } from './prompt.js';
export { processNpcTrackerResponse } from './tracker-update.js';
export { getNpcContextBlock } from './context.js';
export { generationBaseIndex } from './generation-base.js';
export { collectNpcMemoryJobs, runNpcMemoryJobs, createNpcMemoryNow } from './memory.js';
