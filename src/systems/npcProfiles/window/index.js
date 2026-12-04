/**
 * NPC Profiles — NPC window view models and texts (pure, no host or DOM imports).
 */
export { NPC_WINDOW_TEXTS, formatWindowText } from './texts.js';
export { locationsOfNpc } from './npc-locations.js';
export { buildNpcList } from './list.js';
export { buildNpcDetail } from './detail.js';
export { buildDetailActions } from './detail-edits.js';
export { findPanelProfile, mapPanelEdit } from './panel-edit.js';
export { buildLocationList } from './location-list.js';
export {
    createCompareState, promptForRetry, setEditing, setEditedPrompt, startGenerating, failGenerating, setCandidate,
    filesToDelete, markDeleted,
} from './avatar-compare.js';
