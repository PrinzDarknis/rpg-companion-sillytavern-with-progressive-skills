/**
 * NPC Profiles — image data URIs (legacy avatar uploads are stored as base64 data URIs).
 */
import { IMAGE_FORMATS } from './constants.js';

const DATA_URI = /^data:([^;,]+);base64,(.+)$/s;

/** @param {unknown} ref @returns {boolean} True for a `data:` URI (any type). */
export function isDataUri(ref) {
    return typeof ref === 'string' && ref.trim().toLowerCase().startsWith('data:');
}

/**
 * Splits a base64 image data URI for a server upload.
 * @param {unknown} ref
 * @returns {{ format: string, base64: string } | null} null → not a base64 data URI of a supported image type
 */
export function parseImageDataUri(ref) {
    if (typeof ref !== 'string') return null;
    const match = DATA_URI.exec(ref.trim());
    if (!match) return null;
    const format = IMAGE_FORMATS[match[1].toLowerCase()];
    return format ? { format, base64: match[2] } : null;
}
