/**
 * NPC Profiles memories — constants (spec §10).
 */

/** Why a memory is requested. */
export const MEMORY_REASONS = Object.freeze({
    LEFT: 'left',         // (a) the model marked the NPC `left: true`
    ABSENT: 'absent',     // (b) absent `absentAfterTurns` turns without a mark
    SEGMENT: 'segment',   // (c) present `maxSegmentTurns` turns since the segment start → intermediate memory
    MANUAL: 'manual',     // "Create memory now" (NPC window)
});

/** Result codes of a memory job. */
export const MEMORY_RESULTS = Object.freeze({
    STORED: 'STORED',
    FAILED: 'FAILED',           // request failed or the response was unusable → segment stays open
    TARGET_GONE: 'TARGET_GONE', // the triggering message/swipe no longer exists → dropped
    NO_SEGMENT: 'NO_SEGMENT',   // manual trigger: the NPC has nothing to remember (no open segment)
    NO_TARGET: 'NO_TARGET',     // manual trigger: no assistant message could carry the memory
});

/** Upper bound of the memory text taken from a response (one compact paragraph). */
export const MEMORY_MAX_TEXT = 1200;
