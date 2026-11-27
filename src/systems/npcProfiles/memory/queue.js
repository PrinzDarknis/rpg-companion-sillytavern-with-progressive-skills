/**
 * NPC Profiles memories — memory requests run one at a time (spec §10), in the order they were queued. A failing task
 * does not stop the queue.
 */
import { MEMORY_RESULTS } from './constants.js';

let tail = Promise.resolve();

/**
 * @template T
 * @param {() => Promise<T>} task
 * @returns {Promise<T|{ code: 'FAILED', error: string }>} Never rejects
 */
export function enqueueMemoryTask(task) {
    const run = tail.then(task).catch(error => ({ code: MEMORY_RESULTS.FAILED, error: error?.message ?? String(error) }));
    tail = run.then(() => undefined);
    return run;
}

/** Resolves when all queued tasks are done (tests). */
export function whenMemoryQueueIdle() {
    return tail;
}
