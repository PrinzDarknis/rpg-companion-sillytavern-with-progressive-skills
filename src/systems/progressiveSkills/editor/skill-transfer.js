/**
 * Progressive Skills — import/export of skills in the config editor (pure logic, no host or DOM imports).
 *
 * File format: a plain JSON array of skills in config shape without `id`. Export works per group; the import adds
 * the skills to the draft with new ids, and names that already exist get a number suffix (`Name 1`, `Name 2`, …).
 */
import { createSkillId, normalizeConfig, skillGroup } from '../model/index.js';

/** Result codes of a refused import. */
export const IMPORT_CODES = Object.freeze({ NOT_ARRAY: 'notArray', NO_SKILLS: 'noSkills' });

/**
 * @param {object[]} skills - Configured (draft) skills
 * @param {string} group - Group name (compared after trimming)
 * @returns {object[]} Deep copies of the group's skills without `id`, in configuration order
 */
export function exportGroupSkills(skills, group) {
    const wanted = String(group ?? '').trim();
    return skills
        .filter(skill => wanted !== '' && skillGroup(skill) === wanted)
        .map(({ id, ...skill }) => copySkill(skill));
}

/** @returns {string} e.g. "progressive-skills-close_combat.json" */
export function exportFileName(group) {
    return `progressive-skills-${createSkillId(group)}.json`;
}

/**
 * @param {string} name - Wanted (trimmed) name
 * @param {Iterable<string>} takenNames - Names already in use (compared trimmed, case-insensitive)
 * @returns {string} `name` when free, otherwise `name N` with the lowest free N ≥ 1
 */
export function uniqueSkillName(name, takenNames) {
    const taken = new Set([...takenNames].map(lowerTrim));
    if (!taken.has(lowerTrim(name))) return name;
    let counter = 1;
    while (taken.has(lowerTrim(`${name} ${counter}`))) counter++;
    return `${name} ${counter}`;
}

/**
 * Adds imported skills to the draft. Non-objects and skills with an empty name are skipped; missing or wrongly
 * typed fields get their defaults. Values are not range-checked (the editor validation and save guard do that).
 * @param {object} config - Draft configuration (mutated)
 * @param {unknown} data - Parsed JSON of the file
 * @returns {{ok: true, added: object[], renamed: number} | {ok: false, code: string}}
 */
export function importSkills(config, data) {
    if (!Array.isArray(data)) return { ok: false, code: IMPORT_CODES.NOT_ARRAY };
    const candidates = normalizeConfig({ skills: data }).skills;
    const names = config.skills.map(skill => skill.name);
    const ids = config.skills.map(skill => skill.id);
    const added = [];
    let renamed = 0;
    for (const candidate of candidates) {
        const wanted = candidate.name.trim();
        if (wanted === '') continue;
        const name = uniqueSkillName(wanted, names);
        if (name !== wanted) renamed++;
        const skill = { ...candidate, id: createSkillId(name, ids), name };
        names.push(name);
        ids.push(skill.id);
        added.push(skill);
    }
    if (added.length === 0) return { ok: false, code: IMPORT_CODES.NO_SKILLS };
    config.skills.push(...added);
    return { ok: true, added, renamed };
}

function copySkill(skill) {
    return JSON.parse(JSON.stringify(skill));
}

function lowerTrim(name) {
    return String(name ?? '').trim().toLowerCase();
}
