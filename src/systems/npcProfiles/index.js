/**
 * NPC Profiles — persistent per-chat NPC profiles, memories and location register (NPC-Profiles-Spec).
 * Layers (imports only downwards): model ← store ← ai ← integration (host adapters).
 */
export * from './model/index.js';
export * from './store/index.js';
export * from './ai/index.js';
