/**
 * NPC Profiles — own "NPCs" tab (spec §14).
 *
 * The tab setup (desktop and mobile) always creates a hidden "NPCs" tab: a button and a content wrapper with a small
 * header holding the "All NPCs" button. With the global display setting `showNpcsInOwnTab` (and the Present
 * Characters section shown) the existing section `#rpg-thoughts` moves into that tab; otherwise it stays at its
 * baseline place (Status tab on desktop, Info tab on mobile, after the Info Box). The section itself is never
 * re-rendered here.
 *
 * The "All NPCs" button opens the NPC window registered via `setAllNpcsWindowOpener`; it is disabled while NPC
 * Profiles are inactive or no window is registered.
 */
import { extensionSettings } from '../../core/state.js';
import { i18n } from '../../core/i18n.js';
import { isNpcProfilesActive } from '../npcProfiles/integration/active.js';

/** `data-tab` / `data-tab-content` value of the own tab. */
export const NPCS_TAB = 'npcs';

const SECTION = '#rpg-thoughts';
const ALL_NPCS_BUTTON = '.rpg-npcs-all-btn';

/** Tab button and content selectors of both layouts and the baseline tab of the section. */
const LAYOUTS = [
    { buttons: '.rpg-tabs-nav .rpg-tab-btn', contents: '.rpg-tab-content', home: 'status' },
    { buttons: '.rpg-mobile-tabs .rpg-mobile-tab', contents: '.rpg-mobile-tab-content', home: 'info' },
];

/** @type {(() => void)|null} */
let allNpcsWindowOpener = null;

/**
 * Registers the function that opens the NPC window (step N09). Pass null to unregister.
 * @param {(() => void)|null} opener
 */
export function setAllNpcsWindowOpener(opener) {
    allNpcsWindowOpener = typeof opener === 'function' ? opener : null;
    updateAllNpcsButton();
}

/** @returns {boolean} True when the own tab is wanted by the settings. */
export function isNpcsOwnTabWanted() {
    return Boolean(extensionSettings.showNpcsInOwnTab) && Boolean(extensionSettings.showCharacterThoughts);
}

/**
 * Moves the section into the own tab or back to its baseline place and shows/hides the tab button.
 * No-op when no tab layout exists; moves only when the place differs (detach keeps the handlers).
 */
export function placeNpcSection() {
    const $section = $(SECTION);
    if ($section.length === 0) return;
    const ownTab = isNpcsOwnTabWanted();

    for (const layout of LAYOUTS) {
        const $button = $(`${layout.buttons}[data-tab="${NPCS_TAB}"]`);
        const $tab = $(`${layout.contents}[data-tab-content="${NPCS_TAB}"]`);
        if ($button.length === 0 || $tab.length === 0) continue;

        if (ownTab) {
            if ($section.parent()[0] !== $tab[0]) $tab.append($section.detach());
            $button.show();
        } else {
            moveToHomeTab($section, $(`${layout.contents}[data-tab-content="${layout.home}"]`));
            $button.hide();
            if ($button.hasClass('active')) $(layout.buttons).not($button).first().trigger('click');
        }
    }
    updateAllNpcsButton();
}

/**
 * Puts the section back into its baseline tab: directly after the Info Box when it is there, else at the end.
 * @param {JQuery} $section
 * @param {JQuery} $home - Baseline tab content wrapper
 */
function moveToHomeTab($section, $home) {
    if ($home.length === 0 || $section.parent()[0] === $home[0]) return;
    const $infoBox = $home.children('#rpg-info-box');
    if ($infoBox.length > 0) $infoBox.after($section.detach());
    else $home.append($section.detach());
}

/** Enables the "All NPCs" button(s) while NPC Profiles are active and a window is registered. */
export function updateAllNpcsButton() {
    const $buttons = $(ALL_NPCS_BUTTON);
    if ($buttons.length === 0) return;
    const enabled = isNpcProfilesActive() && allNpcsWindowOpener !== null;
    $buttons.prop('disabled', !enabled).toggleClass('rpg-disabled', !enabled);
    const title = enabled
        ? (i18n.getTranslation('npcProfiles.allNpcsTitle') || 'Show all NPCs of this chat')
        : (i18n.getTranslation('npcProfiles.allNpcsInactive') || 'Available while NPC Profiles are active (separate or external mode)');
    $buttons.attr('title', title);
}

/**
 * @param {string} buttonClass - `rpg-tab-btn` (desktop) or `rpg-mobile-tab` (mobile)
 * @returns {string} HTML of the hidden tab button
 */
export function npcsTabButtonHtml(buttonClass) {
    const label = escapeText(i18n.getTranslation('npcProfiles.tabName') || 'NPCs');
    return `<button class="${buttonClass}" data-tab="${NPCS_TAB}" style="display: none;">`
        + `<i class="fa-solid fa-users"></i><span data-i18n-key="npcProfiles.tabName">${label}</span></button>`;
}

/**
 * @param {string} contentClass - `rpg-tab-content` (desktop) or `rpg-mobile-tab-content` (mobile)
 * @returns {JQuery} Content wrapper of the own tab with its header ("All NPCs" button)
 */
export function createNpcsTabContent(contentClass) {
    const label = escapeText(i18n.getTranslation('npcProfiles.allNpcs') || 'All NPCs');
    const $content = $(`<div class="${contentClass} rpg-npcs-tab-content" data-tab-content="${NPCS_TAB}">`
        + '<div class="rpg-npcs-tab-header">'
        + `<button type="button" class="rpg-npcs-all-btn menu_button" disabled>`
        + `<i class="fa-solid fa-address-book"></i><span data-i18n-key="npcProfiles.allNpcs">${label}</span></button>`
        + '</div></div>');
    $content.find(ALL_NPCS_BUTTON).on('click', () => {
        if (!allNpcsWindowOpener || !isNpcProfilesActive()) return;
        try {
            allNpcsWindowOpener();
        } catch (error) {
            console.error('[RPG Companion] Failed to open the NPC window:', error);
        }
    });
    return $content;
}

function escapeText(text) {
    return $('<div>').text(text).html();
}
