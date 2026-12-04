/**
 * NPC Profiles — JSON skeleton of the `characters` section while profiles are active (replaces the baseline skeleton
 * of `buildCharactersJSONInstruction`, same layout): adds `id`, all tracked fields (incl. the hidden default fields)
 * and the optional `left` mark.
 */

/** @param {object} schema - See buildNpcSchema @returns {string} */
export function buildProfileCharactersInstruction(schema) {
    let instruction = '[\n';
    instruction += '  {\n';
    instruction += '    "id": "id from <previous> (omit for new characters)",\n';
    instruction += '    "name": "CharacterName",\n';
    instruction += '    "emoji": "Character Emoji"';

    if (schema.trackedFields.length > 0) {
        instruction += ',\n    "details": {\n';
        schema.trackedFields.forEach((field, i) => {
            const comma = i < schema.trackedFields.length - 1 ? ',' : '';
            instruction += `      "${field.id}": "${field.description}"${comma}\n`;
        });
        instruction += '    }';
    }
    if (schema.relationshipsEnabled) {
        instruction += ',\n    "relationship": {"status": "(choose one: ' + schema.relationshipOptions.join('/') + ')"}';
    }
    if (schema.statDefs.length > 0) {
        instruction += ',\n    "stats": [\n';
        schema.statDefs.forEach((stat, i) => {
            const comma = i < schema.statDefs.length - 1 ? ',' : '';
            instruction += `      {"name": "${stat.name}", "value": X}${comma}\n`;
        });
        instruction += '    ]';
    }
    if (schema.thoughtsEnabled) {
        instruction += `,\n    "thoughts": {"content": "${schema.thoughtsDescription}"}`;
    }
    instruction += ',\n    "left": true (only if the character leaves the scene in this message)';
    instruction += '\n  }\n';
    instruction += ']';
    return instruction;
}
