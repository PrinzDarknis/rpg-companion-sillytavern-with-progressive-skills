/**
 * NPC Profiles — rules for the `characters` section added to the tracker instructions while profiles are active.
 * Wording tuned after the real-model measurement of N03 (2026-11-27): models kept absent characters listed, never used
 * "left", kept a placeholder name next to its id and added a newly named known character a second time; after the
 * first tuning a returning character was no longer listed.
 */
export const NPC_PROFILE_RULES = '\n\nCHARACTERS RULES:\n'
    + '- List only the characters who are physically present in the scene at the END of the latest message. '
    + 'A character who walked away, was sent off or is only mentioned is not present.\n'
    + '- Every character in <previous> has an "id". Always copy the "id" of the same character.\n'
    + '- When the real name of a known character becomes known (e.g. "Burly Smith" is called Bram, the "Guard Captain" '
    + 'is named Hale), keep the SAME "id" and write the new name in "name" (e.g. "Bram", "Captain Hale"). '
    + 'Never list the same person twice.\n'
    + '- A character who arrives or comes back during the latest message IS present: list it (without "id" if it is '
    + 'not in <previous>, even if it was in the scene earlier).\n'
    + '- New characters get no "id".\n'
    + '- In "details" include only the fields whose value changed compared to <previous>; for new characters include all fields.\n'
    + '- If a character from <previous> leaves the scene in the latest message, list it one last time with "left": true; '
    + 'after that, omit it.';
