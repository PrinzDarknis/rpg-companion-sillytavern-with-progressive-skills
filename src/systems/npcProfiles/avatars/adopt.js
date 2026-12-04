/**
 * NPC Profiles — adopting name-mapped avatars into profiles (spec §11): a profile without avatar takes the reference
 * of `npcAvatars[name]`, so a later rename keeps the image. The current name is tried first, then the former names
 * (latest first) — this also covers a rename in the same turn ("unknown catgirl" → "Mary") and renames made before
 * avatars were bound to profiles.
 */
import { nameAvatar } from './lookup.js';

/**
 * @param {object|null} state - Derived NPC state
 * @param {object|null|undefined} npcAvatars - `extensionSettings.npcAvatars`
 * @returns {{ id: string, name: string, avatar: string }[]} One entry per profile to adopt; `name` = the key used
 */
export function findAvatarAdoptions(state, npcAvatars) {
    const adoptions = [];
    for (const profile of state?.profiles ?? []) {
        if (profile.avatar) continue;
        const names = [profile.name, ...[...(profile.formerNames ?? [])].reverse()];
        for (const name of names) {
            const avatar = nameAvatar(npcAvatars, name);
            if (avatar) {
                adoptions.push({ id: profile.id, name, avatar });
                break;
            }
        }
    }
    return adoptions;
}
