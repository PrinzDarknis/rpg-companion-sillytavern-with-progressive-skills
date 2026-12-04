/**
 * NPC Profiles — the NPC window (spec §14), opened by the "All NPCs" button of the own NPCs tab: list of all NPCs of
 * the chat, detail view (edit, avatar, memories, merge, delete) and the location register. All changes are user
 * actions on the selected swipe of the latest assistant message; without one the window is read-only.
 *
 * The DOM exists only while the window is open (no permanent bindings); a chat change closes it.
 */
import { eventSource, event_types } from '../../../../../../../../script.js';
import { extensionSettings } from '../../../core/state.js';
import { renderThoughts } from '../../rendering/thoughts.js';
import { canStoreNpcActions, getNpcWindowState, refreshNpcCharacterThoughts } from '../../npcProfiles/integration/index.js';
import { cancelAvatarCompare, handleAvatarCompareAction, isAvatarCompareOpen, startAvatarCompare } from './avatar-compare.js';
import { readDraft, renderDetailView } from './detail-view.js';
import * as actions from './handlers.js';
import { renderListView } from './list-view.js';
import { renderLocationsView } from './locations-view.js';
import { et } from './text.js';

const ROOT_ID = 'rpg-npc-window';

/** @type {{ $root: JQuery, view: 'list'|'detail'|'locations', npcId: string|null, busy: Set<string>, lastViewKey?: string }|null} */
let current = null;
let chatListenerBound = false;

/** @returns {boolean} */
export function isNpcWindowOpen() {
    return current !== null;
}

/** Opens the window with the list of all NPCs (re-renders it when already open). */
export function openNpcWindow() {
    bindChatListener();
    if (!current) {
        const $root = $(`<div id="${ROOT_ID}" class="rpg-settings-popup rpg-npc-window is-open" role="dialog" aria-modal="true" aria-labelledby="${ROOT_ID}-title">`
            + '<div class="rpg-settings-popup-content rpg-npc-window-content">'
            + '<header class="rpg-settings-popup-header">'
            + `<h3 id="${ROOT_ID}-title"><i class="fa-solid fa-address-book" aria-hidden="true"></i> <span>${et('title')}</span></h3>`
            + `<button type="button" class="rpg-popup-close" data-action="close" aria-label="${et('close')}">&times;</button>`
            + '</header>'
            + '<div class="rpg-settings-popup-body rpg-npc-window-body"></div>'
            + '</div></div>');
        $root.attr('data-theme', extensionSettings.theme || 'modern');
        current = { $root, view: 'list', npcId: null, busy: new Set() };
        bindEvents($root);
        $('body').append($root);
        $root.find('[data-action="close"]').trigger('focus');
    }
    current.view = 'list';
    current.npcId = null;
    render();
}

/** Closes the window and removes its DOM. */
export function closeNpcWindow() {
    if (!current) return;
    cancelAvatarCompare();
    current.$root.remove();
    current = null;
}

function bindChatListener() {
    if (chatListenerBound || !eventSource?.on || !event_types?.CHAT_CHANGED) return;
    eventSource.on(event_types.CHAT_CHANGED, closeNpcWindow);
    chatListenerBound = true;
}

/** Renders the current view (keeps the body's scroll position within the same view). */
function render() {
    if (!current) return;
    const $body = current.$root.find('.rpg-npc-window-body');
    const scroll = $body.scrollTop();
    const state = getNpcWindowState();
    const canEdit = canStoreNpcActions();
    let html = null;
    if (current.view === 'detail') html = renderDetailView(state, current.npcId, { canEdit, busy: current.busy });
    if (current.view === 'locations') html = renderLocationsView(state, { canEdit });
    if (html === null) {
        current.view = 'list';
        current.npcId = null;
        html = renderListView(state);
    }
    const notice = canEdit ? '' : `<p class="rpg-npc-window-notice">${et('noTarget')}</p>`;
    $body.html(notice + html);
    const viewKey = `${current.view}:${current.npcId ?? ''}`;
    $body.scrollTop(viewKey === current.lastViewKey ? scroll : 0);
    current.lastViewKey = viewKey;
}

/** After stored changes: rebuild the panel display and re-render the window. */
function afterChange(changed) {
    if (changed) {
        refreshNpcCharacterThoughts();
        renderThoughts({ preserveScroll: true });
    }
    render();
}

function show(view, npcId = null) {
    current.view = view;
    current.npcId = npcId;
    render();
}

/** Runs a long action with a busy flag (button spinner), then refreshes. */
async function runBusy(key, task) {
    if (!current || current.busy.has(key)) return;
    const session = current;
    session.busy.add(key);
    render();
    try {
        const changed = await task();
        if (current === session) afterChange(changed);
        else if (changed) {
            refreshNpcCharacterThoughts();
            renderThoughts({ preserveScroll: true });
        }
    } finally {
        session.busy.delete(key);
        if (current === session) render();
    }
}

function bindEvents($root) {
    $root.on('click', event => {
        if (event.target === $root[0]) closeNpcWindow();
    });
    $root.on('keydown', event => {
        if (event.key !== 'Escape') return;
        if (isAvatarCompareOpen()) cancelAvatarCompare();
        else closeNpcWindow();
    });
    $root.on('submit', 'form.rpg-npc-window-form', event => {
        event.preventDefault();
        const $form = $(event.currentTarget);
        afterChange(actions.saveNpcDraft(String($form.attr('data-id')), readDraft($form)));
    });
    $root.on('click', '[data-action]', event => {
        const $el = $(event.currentTarget);
        const action = $el.attr('data-action');
        if (action === 'save-npc') return; // handled by the form submit
        event.preventDefault();
        try {
            handleAction(action, $el);
        } catch (error) {
            console.error('[RPG Companion] NPC window action failed:', error);
        }
    });
}

function handleAction(action, $el) {
    if (handleAvatarCompareAction(action)) return undefined;
    const npcId = current.npcId;
    switch (action) {
        case 'close': return closeNpcWindow();
        case 'back': return show('list');
        case 'show-locations': return show('locations');
        case 'open-npc': return show('detail', String($el.attr('data-id')));
        case 'delete-npc':
            if (actions.deleteNpc(npcId)) {
                current.view = 'list';
                afterChange(true);
            }
            return;
        case 'merge-npc': {
            const sourceId = current.$root.find('[data-merge-source]').val();
            if (sourceId) afterChange(actions.mergeNpc(npcId, sourceId));
            return;
        }
        case 'save-memory': {
            const index = Number($el.attr('data-index'));
            const text = $el.closest('.rpg-npc-window-memory').find('[data-memory-text]').val();
            return afterChange(actions.saveMemory(npcId, index, text));
        }
        case 'delete-memory': return afterChange(actions.deleteMemory(npcId, Number($el.attr('data-index'))));
        case 'create-memory': return runBusy(`memory:${npcId}`, () => actions.createMemoryNow(npcId));
        case 'upload-avatar': return runBusy(`upload:${npcId}`, () => actions.uploadAvatar(npcId));
        case 'remove-avatar': return afterChange(actions.removeAvatar(npcId));
        case 'regenerate-avatar': return runBusy(`avatar:${npcId}`, () => regenerateAvatarWithCompare(npcId));
        case 'rename-location': {
            const $item = $el.closest('.rpg-npc-window-location');
            return afterChange(actions.renameLocation(String($item.attr('data-location')), $item.find('[data-location-name]').val()));
        }
        case 'merge-location': {
            const $item = $el.closest('.rpg-npc-window-location');
            return afterChange(actions.mergeLocation(String($item.attr('data-location')), $item.find('[data-merge-location]').val()));
        }
        default:
            return undefined;
    }
}

/**
 * "Regenerate": opens the avatar compare dialog (plan-npcs N11) over the window content once the candidate exists;
 * nothing changes until the user chooses.
 * @returns {Promise<false>} The window refreshes itself after a choice (`onDone`)
 */
async function regenerateAvatarWithCompare(npcId) {
    const session = current;
    await startAvatarCompare(npcId, {
        $container: session.$root.find('.rpg-npc-window-content'),
        isAlive: () => current === session,
        onDone: changed => {
            if (current === session) afterChange(changed);
        },
    });
    return false;
}

/** For tests: the window root (or an empty set). */
export function getNpcWindowRoot() {
    return current ? current.$root : $();
}
