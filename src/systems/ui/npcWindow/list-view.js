/**
 * NPC window — list view: all NPCs (present first, then last seen) with avatar, name, last seen and locations.
 */
import { buildNpcList } from '../../npcProfiles/window/index.js';
import { resolveProfilePortrait } from '../../npcProfiles/integration/index.js';
import { esc, et } from './text.js';

/**
 * @param {object} state - Current NPC state
 * @returns {string} HTML of the view body
 */
export function renderListView(state) {
    const entries = buildNpcList(state);
    const toolbar = '<div class="rpg-npc-window-toolbar">'
        + `<span class="rpg-npc-window-count">${et('count', { count: entries.length })}</span>`
        + `<button type="button" class="menu_button rpg-npc-window-btn" data-action="show-locations">`
        + `<i class="fa-solid fa-map-location-dot"></i> ${et('locations')}</button></div>`;
    if (entries.length === 0) return `${toolbar}<p class="rpg-npc-window-empty">${et('noNpcs')}</p>`;

    const rows = entries.map(entry => {
        const profile = state.profiles.find(p => p.id === entry.id);
        const status = entry.present
            ? `<span class="rpg-npc-window-present">${et('present')}</span>`
            : et('lastSeen', { turn: entry.lastSeenTurn });
        const locations = entry.locations.length > 0 ? ` · <i class="fa-solid fa-location-dot"></i> ${esc(entry.locations.join(', '))}` : '';
        return `<li><button type="button" class="rpg-npc-window-row" data-action="open-npc" data-id="${esc(entry.id)}">`
            + `<img class="rpg-npc-window-avatar" src="${esc(resolveProfilePortrait(profile))}" alt="" loading="lazy">`
            + '<span class="rpg-npc-window-row-main">'
            + `<span class="rpg-npc-window-row-name">${esc(entry.emoji)} ${esc(entry.name)}</span>`
            + `<span class="rpg-npc-window-row-meta">${status}${locations}</span>`
            + '</span></button></li>';
    });
    return `${toolbar}<ul class="rpg-npc-window-list">${rows.join('')}</ul>`;
}
