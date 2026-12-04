/**
 * NPC window — location register view: every location with former names and the NPCs met there; rename and merge.
 */
import { buildLocationList } from '../../npcProfiles/window/index.js';
import { esc, et } from './text.js';

/**
 * @param {object} state - Current NPC state
 * @param {{ canEdit: boolean }} options
 * @returns {string} HTML of the view body
 */
export function renderLocationsView(state, { canEdit }) {
    const off = canEdit ? '' : ' disabled';
    const toolbar = '<div class="rpg-npc-window-toolbar">'
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="back"><i class="fa-solid fa-arrow-left"></i> ${et('back')}</button>`
        + `<span class="rpg-npc-window-id">${et('locations')}</span></div>`;
    const locations = buildLocationList(state);
    if (locations.length === 0) return `${toolbar}<p class="rpg-npc-window-empty">${et('noLocations')}</p>`;

    const items = locations.map(location => {
        const former = location.formerNames.length > 0 ? `<div class="rpg-npc-window-former">${et('formerNames')}: ${esc(location.formerNames.join(', '))}</div>` : '';
        const npcs = location.npcs.length > 0
            ? `<div class="rpg-npc-window-hint">${et('npcsHere')}: ${location.npcs.map(n => `<a href="#" data-action="open-npc" data-id="${esc(n.id)}">${esc(n.name)}</a>`).join(', ')}</div>`
            : '';
        const merge = location.others.length > 0
            ? `<div class="rpg-npc-window-inline"><select data-merge-location${off} title="${et('mergeLocationHint')}"><option value="">${et('mergeLocationHint')}</option>`
                + location.others.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('')
                + `</select><button type="button" class="menu_button rpg-npc-window-btn" data-action="merge-location"${off}><i class="fa-solid fa-code-merge"></i> ${et('merge')}</button></div>`
            : '';
        const current = location.current ? ` <span class="rpg-npc-window-present">${et('currentLocation')}</span>` : '';
        return `<li class="rpg-npc-window-location" data-location="${esc(location.name)}">`
            + `<div class="rpg-npc-window-row-name"><i class="fa-solid fa-location-dot"></i> ${esc(location.name)}${current}</div>${former}${npcs}`
            + `<div class="rpg-npc-window-inline"><input type="text" data-location-name value="${esc(location.name)}"${off}>`
            + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="rename-location"${off}><i class="fa-solid fa-pen"></i> ${et('rename')}</button></div>`
            + merge + '</li>';
    }).join('');
    return `${toolbar}<ul class="rpg-npc-window-locations">${items}</ul>`;
}
