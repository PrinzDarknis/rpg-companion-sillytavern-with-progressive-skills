/**
 * NPC Profiles — the NPC part of the chat request context (separate/external mode, spec §9): present NPCs and absent
 * NPCs that are mentioned in recent messages, each with all tracked fields, relationship, stats (fixes the baseline gap
 * of missing NPC stats, KNOWN-ISSUES §3), the last thoughts (present NPCs) and the latest memories.
 * Layout follows the baseline "Present Characters" summary (`- Name:` + indented `Label: value` lines).
 */

/**
 * @param {{ present: object[], mentioned: object[], schema: object, injectLast: number, thoughtsById?: object }} input
 * @returns {string} Block text ('' when there is nothing to tell)
 */
export function buildNpcContextBlock({ present, mentioned, schema, injectLast, thoughtsById = {} }) {
    let text = '';
    if (present.length > 0) {
        text += 'Present Characters:\n';
        for (const profile of present) text += describeProfile(profile, schema, injectLast, thoughtsById[profile.id]);
    }
    if (mentioned.length > 0) {
        if (text) text += '\n';
        text += 'Characters mentioned recently (not present in the scene):\n';
        for (const profile of mentioned) text += describeProfile(profile, schema, injectLast);
    }
    return text;
}

function describeProfile(profile, schema, injectLast, thoughts) {
    let text = `- ${profile.name}:\n`;
    for (const field of schema.trackedFields) {
        const value = profile.fields?.[field.id];
        if (value) text += `  ${field.name}: ${value}\n`;
    }
    if (schema.relationshipsEnabled && profile.relationship) text += `  Relationship: ${profile.relationship}\n`;
    const stats = schema.statDefs.filter(def => profile.stats?.[def.id] !== undefined)
        .map(def => `${def.name}: ${profile.stats[def.id]}`);
    if (stats.length > 0) text += `  Stats: ${stats.join(', ')}\n`;
    if (thoughts) text += `  Thoughts: ${thoughts}\n`;
    const memories = (profile.memories ?? []).slice(-Math.max(0, injectLast));
    if (injectLast > 0 && memories.length > 0) {
        text += '  Memories:\n';
        for (const memory of memories) {
            const time = [memory.timeFrom, memory.timeTo].filter(Boolean);
            const when = time.length === 0 ? '' : `[${[...new Set(time)].join(' – ')}] `;
            text += `    - ${when}${memory.text}\n`;
        }
    }
    return text;
}
