/**
 * NPC window — detail view of one NPC: avatar actions, the edit form (name, emoji, all tracked fields incl. hidden
 * ones, stats, relationship), memories, locations, merge and delete. `readDraft` reads the form back.
 */
import { buildNpcDetail } from '../../npcProfiles/window/index.js';
import { getNpcSchema, resolveProfilePortrait } from '../../npcProfiles/integration/index.js';
import { esc, et } from './text.js';

/**
 * @param {object} state - Current NPC state
 * @param {string} npcId
 * @param {{ canEdit: boolean, busy: Set<string> }} options
 * @returns {string|null} HTML of the view body, null for an unknown NPC
 */
export function renderDetailView(state, npcId, { canEdit, busy }) {
    const detail = buildNpcDetail(state, npcId, getNpcSchema());
    if (!detail) return null;
    const off = canEdit ? '' : ' disabled';
    return '<div class="rpg-npc-window-toolbar">'
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="back"><i class="fa-solid fa-arrow-left"></i> ${et('back')}</button>`
        + `<span class="rpg-npc-window-id">${esc(detail.id)}</span></div>`
        + renderHead(detail, off, busy)
        + renderForm(detail, off)
        + renderMemories(detail, off, busy)
        + renderLocations(detail)
        + renderMerge(detail, off)
        + `<div class="rpg-npc-window-section rpg-npc-window-danger"><button type="button" class="menu_button rpg-npc-window-btn"`
        + ` data-action="delete-npc"${off}><i class="fa-solid fa-trash"></i> ${et('deleteNpc')}</button></div>`;
}

function renderHead(detail, off, busy) {
    const generating = busy.has(`avatar:${detail.id}`);
    const status = detail.present ? `<span class="rpg-npc-window-present">${et('present')}</span>` : et('lastSeen', { turn: detail.lastSeenTurn });
    const former = detail.formerNames.length > 0
        ? `<div class="rpg-npc-window-former">${et('formerNames')}: ${esc(detail.formerNames.join(', '))}</div>` : '';
    return '<div class="rpg-npc-window-head">'
        + `<img class="rpg-npc-window-portrait" src="${esc(resolveProfilePortrait(detail))}" alt="${et('avatar')}">`
        + '<div class="rpg-npc-window-head-main">'
        + `<div class="rpg-npc-window-title">${esc(detail.emoji)} ${esc(detail.name)}</div>`
        + `<div class="rpg-npc-window-status">${status}</div>${former}`
        + '<div class="rpg-npc-window-avatar-actions">'
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="upload-avatar"${off}><i class="fa-solid fa-upload"></i> ${et('upload')}</button>`
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="remove-avatar"${off}><i class="fa-solid fa-xmark"></i> ${et('removeAvatar')}</button>`
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="regenerate-avatar"${generating ? ' disabled' : off}>`
        + `<i class="fa-solid ${generating ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}"></i> ${et('regenerate')}</button>`
        + '</div></div></div>';
}

function renderForm(detail, off) {
    const fields = detail.fields.map(field => {
        const note = field.tracked ? (field.visible ? '' : ` <small>(${et('hiddenField')})</small>`) : ` <small>(${et('untrackedField')})</small>`;
        return `<label class="rpg-npc-window-field"><span>${esc(field.name)}${note}</span>`
            + `<textarea rows="2" data-edit-field="${esc(field.id)}"${off}>${esc(field.value)}</textarea></label>`;
    }).join('');
    const stats = detail.stats.map(stat => {
        const note = stat.tracked ? '' : ` <small>(${et('untrackedField')})</small>`;
        return `<label class="rpg-npc-window-stat"><span>${esc(stat.name)}${note}</span>`
            + `<input type="number" min="0" max="100" step="1" data-edit-stat="${esc(stat.id)}" value="${stat.value ?? ''}"${off}></label>`;
    }).join('');
    const relationship = detail.relationship.enabled
        ? `<label class="rpg-npc-window-field"><span>${et('relationship')}</span><select data-edit="relationship"${off}>`
            + `<option value=""${detail.relationship.value === '' ? ' selected' : ''}>—</option>`
            + detail.relationship.options.map(o => `<option value="${esc(o)}"${o === detail.relationship.value ? ' selected' : ''}>${esc(o)}</option>`).join('')
            + '</select></label>'
        : '';
    return `<form class="rpg-npc-window-section rpg-npc-window-form" data-id="${esc(detail.id)}" autocomplete="off">`
        + '<div class="rpg-npc-window-row-inputs">'
        + `<label class="rpg-npc-window-field rpg-npc-window-name"><span>${et('name')}</span><input type="text" data-edit="name" value="${esc(detail.name)}"${off}></label>`
        + `<label class="rpg-npc-window-field rpg-npc-window-emoji"><span>${et('emoji')}</span><input type="text" data-edit="emoji" value="${esc(detail.emoji)}"${off}></label>`
        + '</div>'
        + `<h4>${et('profile')}</h4>${fields}`
        + (stats ? `<h4>${et('stats')}</h4><div class="rpg-npc-window-stats">${stats}</div>` : '')
        + relationship
        + `<div class="rpg-npc-window-form-actions"><button type="submit" class="menu_button rpg-npc-window-btn" data-action="save-npc"${off}>`
        + `<i class="fa-solid fa-floppy-disk"></i> ${et('save')}</button></div></form>`;
}

function renderMemories(detail, off, busy) {
    const running = busy.has(`memory:${detail.id}`);
    const create = `<button type="button" class="menu_button rpg-npc-window-btn" data-action="create-memory" title="${et('createMemoryTitle')}"`
        + `${running || !detail.canCreateMemory ? ' disabled' : off}><i class="fa-solid ${running ? 'fa-spinner fa-spin' : 'fa-feather'}"></i> ${et('createMemory')}</button>`;
    const items = detail.memories.map(memory => {
        const time = [memory.timeFrom, memory.timeTo].filter(Boolean);
        const when = [time.length === 2 && time[0] !== time[1] ? `${time[0]} – ${time[1]}` : time[0], `#${memory.fromTurn}–#${memory.toTurn}`]
            .filter(Boolean).join(' · ');
        return `<li class="rpg-npc-window-memory" data-index="${memory.index}"><div class="rpg-npc-window-memory-meta">${esc(when)}</div>`
            + `<textarea rows="3" data-memory-text${off}>${esc(memory.text)}</textarea>`
            + '<div class="rpg-npc-window-memory-actions">'
            + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="save-memory" data-index="${memory.index}"${off}><i class="fa-solid fa-floppy-disk"></i> ${et('saveMemory')}</button>`
            + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="delete-memory" data-index="${memory.index}"${off}><i class="fa-solid fa-trash"></i> ${et('deleteMemory')}</button>`
            + '</div></li>';
    }).join('');
    return `<div class="rpg-npc-window-section"><h4>${et('memories')} ${create}</h4>`
        + (items ? `<ol class="rpg-npc-window-memories">${items}</ol>` : `<p class="rpg-npc-window-empty">${et('noMemories')}</p>`)
        + '</div>';
}

function renderLocations(detail) {
    if (detail.locations.length === 0) return '';
    return `<div class="rpg-npc-window-section"><h4>${et('locationsOfNpc')}</h4><p>${esc(detail.locations.join(', '))}</p></div>`;
}

function renderMerge(detail, off) {
    if (detail.mergeCandidates.length === 0) return '';
    const options = detail.mergeCandidates.map(c => `<option value="${esc(c.id)}">${esc(c.name)} (${esc(c.id)})</option>`).join('');
    return `<div class="rpg-npc-window-section"><h4>${et('merge')}</h4><p class="rpg-npc-window-hint">${et('mergeHint')}</p>`
        + `<div class="rpg-npc-window-inline"><select data-merge-source${off}><option value="">${et('mergeSelect')}</option>${options}</select>`
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="merge-npc"${off}><i class="fa-solid fa-code-merge"></i> ${et('merge')}</button></div></div>`;
}

/**
 * @param {JQuery} $form - The detail form
 * @returns {{ name: string, emoji: string, fields: object, stats: object, relationship?: string }}
 */
export function readDraft($form) {
    const draft = { name: $form.find('[data-edit="name"]').val(), emoji: $form.find('[data-edit="emoji"]').val(), fields: {}, stats: {} };
    $form.find('[data-edit-field]').each((_, el) => { draft.fields[el.dataset.editField] = el.value; });
    $form.find('[data-edit-stat]').each((_, el) => { draft.stats[el.dataset.editStat] = el.value; });
    const $relationship = $form.find('[data-edit="relationship"]');
    if ($relationship.length > 0) draft.relationship = $relationship.val();
    return draft;
}
