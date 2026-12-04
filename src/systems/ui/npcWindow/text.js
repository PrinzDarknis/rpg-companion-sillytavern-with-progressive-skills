/**
 * NPC window — texts (locale key `npcWindow.<key>`, English default) and HTML escaping.
 */
import { i18n } from '../../../core/i18n.js';
import { NPC_WINDOW_TEXTS, formatWindowText } from '../../npcProfiles/window/index.js';

/**
 * @param {string} key - Key of NPC_WINDOW_TEXTS
 * @param {object} [values] - Placeholder values
 * @returns {string} Plain text (escape before putting it into HTML)
 */
export function t(key, values) {
    return formatWindowText(i18n.getTranslation(`npcWindow.${key}`) || NPC_WINDOW_TEXTS[key] || key, values);
}

/** @returns {string} `value` escaped for HTML text and attribute values */
export function esc(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/** @returns {string} Escaped translated text */
export function et(key, values) {
    return esc(t(key, values));
}
