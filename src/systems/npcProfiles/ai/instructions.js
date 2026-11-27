/**
 * NPC Profiles — rules for the `characters` section added to the tracker instructions while profiles are active.
 */
export const NPC_PROFILE_RULES = '\n\nCHARACTERS: Every character in <previous> has an "id". Keep the same "id" for the same character, '
    + 'also when its name changes (e.g. once its real name becomes known). New characters get no "id". '
    + 'In "details" include only the fields whose value changed compared to <previous>; for new characters include all fields. '
    + 'Add "left": true to a character who leaves the scene in this message. Characters who are no longer present are omitted.';
