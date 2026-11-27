/**
 * NPC Profiles memories — reading the memory response `{ "mode": "new" | "merge", "memory": "…" }`. Tolerates code
 * fences, reasoning blocks, text around the JSON object and raw line breaks inside the strings. `merge` without a last memory and unknown modes count as
 * `new`; a missing or empty memory text is an error (nothing is stored, the segment stays open).
 */
import { MEMORY_MAX_TEXT } from './constants.js';

/**
 * @param {unknown} response - Raw model text
 * @param {{ hasLastMemory: boolean }} options
 * @returns {{ ok: true, mode: 'new'|'merge', memory: string } | { ok: false, error: string }}
 */
export function parseMemoryResponse(response, { hasLastMemory }) {
    if (typeof response !== 'string') return { ok: false, error: 'empty response' };
    const text = response.replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi, '');
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end <= start) return { ok: false, error: 'no JSON object' };
    const parsed = parseJson(text.slice(start, end + 1));
    if (parsed === undefined) return { ok: false, error: 'invalid JSON' };
    const memory = typeof parsed?.memory === 'string' ? parsed.memory.replace(/\s+/g, ' ').trim() : '';
    if (memory === '') return { ok: false, error: 'no memory text' };
    const mode = parsed.mode === 'merge' && hasLastMemory ? 'merge' : 'new';
    return { ok: true, mode, memory: memory.length > MEMORY_MAX_TEXT ? memory.slice(0, MEMORY_MAX_TEXT - 1).trimEnd() + '…' : memory };
}

/** JSON.parse; on failure once more with raw control characters (line breaks inside strings) as spaces. */
function parseJson(text) {
    for (const candidate of [text, text.replace(/[\u0000-\u001f]+/g, ' ')]) {
        try {
            return JSON.parse(candidate);
        } catch {
            // next candidate
        }
    }
    return undefined;
}
