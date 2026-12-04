/**
 * NPC Profiles — master switch in the tracker editor ("Present Characters" tab). Writes
 * `trackerConfig.presentCharacters.profiles.enabled` (part of the preset); the editor's Apply/Cancel flow handles
 * saving and reverting like for every other field of the tab.
 */
import { extensionSettings } from '../../core/state.js';
import { i18n } from '../../core/i18n.js';
import { normalizeProfilesConfig } from '../npcProfiles/model/index.js';

const KEY_PREFIX = 'template.trackerEditorModal.presentCharactersTab.';

/**
 * @param {object} presentCharactersConfig - `trackerConfig.presentCharacters`
 * @returns {string} HTML of the section (title, checkbox, one-line hint).
 */
export function renderNpcProfilesToggle(presentCharactersConfig) {
    const enabled = normalizeProfilesConfig(presentCharactersConfig?.profiles).enabled;
    let html = `<h4><i class="fa-solid fa-address-book"></i> ${i18n.getTranslation(KEY_PREFIX + 'npcProfilesTitle')}</h4>`;
    html += '<div class="rpg-editor-toggle-row">';
    html += `<input type="checkbox" id="rpg-npc-profiles-enabled" ${enabled ? 'checked' : ''}>`;
    html += `<label for="rpg-npc-profiles-enabled">${i18n.getTranslation(KEY_PREFIX + 'enableNpcProfiles')}</label>`;
    html += '</div>';
    html += `<p class="rpg-editor-hint">${i18n.getTranslation(KEY_PREFIX + 'npcProfilesHint')}</p>`;
    return html;
}

/** Binds the checkbox; only a change writes the setting (untouched presets stay byte-identical). */
export function bindNpcProfilesToggle() {
    $('#rpg-npc-profiles-enabled').off('change').on('change', function () {
        const presentCharacters = extensionSettings.trackerConfig.presentCharacters;
        presentCharacters.profiles = {
            ...normalizeProfilesConfig(presentCharacters.profiles),
            enabled: $(this).is(':checked'),
        };
    });
}
