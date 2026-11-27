/**
 * NPC Profiles memories — running one memory job: request → parse → store on the job's target. Never throws; the
 * caller decides about notifications.
 */
import { MEMORY_RESULTS } from './constants.js';
import { parseMemoryResponse } from './response.js';

/**
 * @param {object} job - See job.js
 * @param {{ generate: (messages: object[]) => Promise<string>,
 *   store: (target: object, memory: object) => { ok: boolean } }} deps
 * @returns {Promise<{ code: string, error?: string, memory?: object }>}
 */
export async function runMemoryJob(job, { generate, store }) {
    let response;
    try {
        response = await generate(job.messages);
    } catch (error) {
        return { code: MEMORY_RESULTS.FAILED, error: error?.message ?? String(error) };
    }
    const parsed = parseMemoryResponse(response, { hasLastMemory: job.hasLastMemory });
    if (!parsed.ok) return { code: MEMORY_RESULTS.FAILED, error: parsed.error };
    const memory = {
        npcId: job.npcId, mode: parsed.mode, text: parsed.memory,
        timeFrom: job.timeFrom, timeTo: job.timeTo, fromTurn: job.fromTurn, toTurn: job.toTurn,
    };
    try {
        const stored = store(job.target, memory);
        return stored?.ok ? { code: MEMORY_RESULTS.STORED, memory } : { code: MEMORY_RESULTS.TARGET_GONE };
    } catch (error) {
        return { code: MEMORY_RESULTS.FAILED, error: error?.message ?? String(error) };
    }
}
