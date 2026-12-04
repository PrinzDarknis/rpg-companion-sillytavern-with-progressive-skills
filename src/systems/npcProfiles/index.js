/**
 * NPC Profiles — persistent per-chat NPC profiles, memories and location register (NPC-Profiles-Spec).
 * Layers (imports only downwards): model ← store ← ai ← memory ← locations ← avatars ← window ← integration (host adapters).
 */
export * from './model/index.js';
export * from './store/index.js';
export * from './ai/index.js';
export * from './memory/index.js';
export * from './locations/index.js';
export * from './avatars/index.js';
export * from './window/index.js';
