/**
 * NPC Profiles location register — one short line per NPC for the location hint: the first sentence of the latest
 * memory, else of the appearance; at most HINT_LINE_MAX characters (cut at a word boundary).
 */
import { HINT_LINE_MAX } from './constants.js';

/** @returns {string} Short line ('' when the NPC has neither a memory nor an appearance) */
export function npcShortLine(profile, max = HINT_LINE_MAX) {
    const source = [profile?.memories?.at(-1)?.text, profile?.fields?.appearance]
        .find(text => typeof text === 'string' && text.trim() !== '');
    if (!source) return '';
    return shorten(firstSentence(source.trim().replace(/\s+/g, ' ')), max);
}

function firstSentence(text) {
    const match = /^.+?[.!?](?=\s|$)/.exec(text);
    return match ? match[0] : text;
}

function shorten(text, max) {
    if (text.length <= max) return text;
    const cut = text.slice(0, max - 1);
    const space = cut.lastIndexOf(' ');
    return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[\s,;:.–-]+$/, '')}…`;
}
