/**
 * NPC window — avatar compare dialog (plan-npcs N11): current avatar left, generated candidate right; "Retry" and
 * "Edit prompt" above the candidate; an optional prompt editor below. An overlay inside the window content.
 */
import { promptForRetry } from '../../npcProfiles/window/index.js';
import { esc, et } from './text.js';

export const COMPARE_CLASS = 'rpg-npc-avatar-compare';

/**
 * @param {import('../../npcProfiles/window/avatar-compare.js').AvatarCompareState} state
 * @returns {string} HTML of the overlay
 */
export function renderAvatarCompare(state) {
    const off = state.generating ? ' disabled' : '';
    const titleId = `${COMPARE_CLASS}-title`;
    const spinner = state.generating
        ? '<div class="rpg-npc-avatar-compare-busy"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i></div>' : '';
    const error = state.error ? `<p class="rpg-npc-avatar-compare-error" role="alert">${et(state.error)}</p>` : '';
    const edited = state.editedPrompt !== null ? `<p class="rpg-npc-avatar-compare-note">${et('editedPromptActive')}</p>` : '';
    return `<div class="${COMPARE_CLASS}" role="dialog" aria-modal="true" aria-labelledby="${titleId}">`
        + '<div class="rpg-npc-avatar-compare-box">'
        + '<div class="rpg-npc-avatar-compare-header">'
        + `<h4 id="${titleId}">${et('compareTitle', { name: state.name })}</h4>`
        + `<button type="button" class="rpg-popup-close" data-action="compare-close" aria-label="${et('close')}">&times;</button>`
        + '</div>'
        + '<div class="rpg-npc-avatar-compare-columns">'
        + '<div class="rpg-npc-avatar-compare-col" data-side="current">'
        + `<div class="rpg-npc-avatar-compare-label">${et('currentAvatar')}</div>`
        + '<div class="rpg-npc-avatar-compare-tools"></div>'
        + `<div class="rpg-npc-avatar-compare-image"><img src="${esc(state.current)}" alt="${et('currentAvatar')}"></div>`
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="compare-keep-current"${off}>`
        + `<i class="fa-solid fa-rotate-left"></i> ${et('keepCurrent')}</button>`
        + '</div>'
        + '<div class="rpg-npc-avatar-compare-col" data-side="new">'
        + `<div class="rpg-npc-avatar-compare-label">${et('newAvatar')}</div>`
        + '<div class="rpg-npc-avatar-compare-tools">'
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="compare-retry"${off}>`
        + `<i class="fa-solid fa-arrows-rotate"></i> ${et('retry')}</button>`
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="compare-edit-prompt"${off}>`
        + `<i class="fa-solid fa-pen"></i> ${et('editPrompt')}</button>`
        + '</div>'
        + `<div class="rpg-npc-avatar-compare-image"><img src="${esc(state.candidate)}" alt="${et('newAvatar')}">${spinner}</div>`
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="compare-use-new"${off}>`
        + `<i class="fa-solid fa-check"></i> ${et('useNew')}</button>`
        + '</div>'
        + '</div>'
        + error + edited
        + (state.editing ? renderPromptEditor(state) : '')
        + '</div></div>';
}

function renderPromptEditor(state) {
    return '<div class="rpg-npc-avatar-compare-prompt">'
        + `<label><span>${et('imagePrompt')}</span>`
        + `<textarea rows="6" data-compare-prompt>${esc(promptForRetry(state))}</textarea></label>`
        + `<small>${et('promptHint')}</small>`
        + '<div class="rpg-npc-avatar-compare-prompt-actions">'
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="compare-send-prompt">`
        + `<i class="fa-solid fa-paper-plane"></i> ${et('sendPrompt')}</button>`
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="compare-cancel-edit">${et('cancelEdit')}</button>`
        + '</div></div>';
}
