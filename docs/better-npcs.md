# Better NPCs

Better NPCs is an addition of this extended RPG Companion version. It turns the NPCs of the **Present Characters**
tracker into persistent **NPC Profiles**: every NPC of a chat keeps its fields, stats, relationship and avatar even
while it is not in the scene, remembers what it experienced, and is linked to the locations where it was met.

Without the feature an NPC only exists in the snapshot of the current message: when the model leaves an NPC out,
its data is lost and a returning NPC starts from scratch. With Better NPCs a returning NPC is recognised and
continues where it left off.

## Contents

- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Concepts](#concepts)
- [Settings](#settings)
- [How it works](#how-it-works)
- [Memories](#memories)
- [Location register](#location-register)
- [Avatars](#avatars)
- [NPCs tab and the "All NPCs" window](#npcs-tab-and-the-all-npcs-window)
- [Editing in the panel](#editing-in-the-panel)
- [Swipes, chats and presets](#swipes-chats-and-presets)
- [Tips](#tips)
- [Troubleshooting](#troubleshooting)

## Requirements

- Generation mode **Separate** or **External**. In **Together** mode NPCs behave as in the original extension;
  stored profiles are kept.
- **Present Characters** enabled in the tracker configuration.
- For the location register: the Info Box **Location** widget enabled.

## Quick start

1. Open **Tracker Settings** (Edit Trackers) and switch to the **Present Characters** tab.
2. Check **Enable NPC Profiles** at the top and click **Save & Apply**.
3. Optional: in the extension settings (Display) enable **Show NPCs in Own Tab** to get the **NPCs** tab with the
   **All NPCs** button.
4. Play. NPCs that appear are stored as profiles automatically; when they leave the scene, a short memory of their
   appearance is written.

## Concepts

| Term | Meaning |
|---|---|
| Profile | Persistent record of one NPC in one chat: id, name, former names, emoji, fields, stats, relationship, avatar, memories |
| Id | Chat-local, stable identifier (`npc_1`, `npc_2`, …). Renames keep the id and therefore the profile and the avatar |
| Present NPC | NPC that is part of the current scene (shown in Present Characters) |
| Absent NPC | NPC with a profile that is currently not in the scene |
| Appearance | The messages from an NPC's (re)appearance to its departure |
| Memory | One compact paragraph per appearance, written from the NPC's point of view, with the in-chat time |
| Location register | List of the locations of the chat, each with the NPCs met there |
| Turn | One AI message with a tracker update |

## Settings

### In the user interface

| Setting | Where | Default | Description |
|---|---|---|---|
| Enable NPC Profiles | Tracker Settings → Present Characters (saved in the preset) | off | Master switch for profiles, memories, location register and the NPC context. Off = behaviour of the original extension |
| Show NPCs in Own Tab | Extension settings → Display (global) | off | Moves the Present Characters section into its own **NPCs** tab with the **All NPCs** button |

### Advanced (preset JSON only)

The following values have no controls in the UI. They are part of the tracker preset under
`trackerConfig.presentCharacters.profiles` and can be changed by exporting the preset, editing the JSON and
importing it again. Invalid values fall back to the default.

| Key | Default | Description |
|---|---|---|
| `memory.enabled` | `true` | Create memories at all |
| `memory.absentAfterTurns` | `3` | An NPC that is absent this many turns without being marked as leaving counts as having left (memory is written) |
| `memory.maxSegmentTurns` | `20` | An NPC present this many turns without a memory gets an intermediate memory |
| `memory.maxChars` | `12000` | Character budget of the chat text sent with a memory request (oldest messages are dropped first) |
| `memory.injectLast` | `3` | Number of most recent memories per NPC given to the chat model |
| `locations.enabled` | `true` | Location register on/off (inactive while the Info Box Location widget is off) |
| `locations.hintEveryTurns` | `10` | How often the chat model is reminded of the NPCs of the current location (also on every location change) |

## How it works

**Tracker update.** The tracker request additionally receives the present NPCs with their id and current profile
values, plus the known location names. The model answers in the usual Present Characters format and

- keeps the id of known NPCs; new NPCs get a new id from the extension,
- reports profile fields only when they change (all fields for new NPCs),
- may mark an NPC with `left` when it leaves the scene in this message.

The extension maps each entry to a profile: by id, otherwise by name (also former names, case-insensitive, no fuzzy
matching), otherwise a new profile is created. A changed name is stored as a rename. Unknown ids reported by the
model are ignored. Afterwards the Present Characters panel, thought bubbles and expressions are filled from the
profiles as before.

**Profile fields.** Every NPC tracks the default fields **Appearance, Demeanor, Personality, Quirks** and
**Specials** (unique traits, abilities or other distinguishing properties), combined with the custom fields of the
preset:

- A preset field with the same name overrides the default field (instruction, enabled state).
- Default fields that the preset does not define are tracked but hidden in the panel; they are visible in the NPC
  window.
- A default field that is defined in the preset but disabled is not tracked at all.
- Stats and relationship follow the existing Present Characters configuration.

**Chat request.** Before each chat generation the chat model receives one block with every present NPC (fields,
stats, relationship, latest memories) and every absent NPC whose name appears in your last message or the last two
messages. So the model knows an NPC that is mentioned or returns, including what happened with it before. This also
gives the chat model the NPC stats in Separate mode, which the original extension does not send.

## Memories

A memory is written by a separate AI request (same connection as the tracker update, one at a time) when

- the model marks an NPC as leaving,
- an NPC has been absent for `absentAfterTurns` turns,
- an NPC has been present for `maxSegmentTurns` turns (intermediate memory), or
- you click **Create memory now** in the NPC window.

The request contains the messages of the appearance, the NPC's profile, its last memory and the current in-chat
time (Info Box date and time). The result is one compact paragraph. If the last memory is close in in-chat time,
the model may merge both into one memory instead of adding a new one.

If a memory request fails, a warning is shown and the appearance stays open, so the next trigger or a manual
**Create memory now** retries it. Memories can be edited and deleted in the NPC window.

## Location register

While active, the current Info Box location is recorded after every tracker update together with all present NPCs.
An NPC can be listed at several locations. Placeholder locations such as `Unknown` or `n/a` are ignored.

- The tracker model is told the known location names and asked to reuse the exact name when it is the same place,
  so a location does not appear twice under slightly different names.
- On a location change, and every `hintEveryTurns` turns at the same location, the chat model gets a short list of
  the NPCs known at this location that are not present (name and one short line). They **may, but need not**
  appear; the chat model decides. There is no randomness in the extension.

Locations can be renamed and merged in the NPC window.

## Avatars

- Every profile can have its own avatar. Because it is bound to the id, it survives renames.
- Name-based avatars of the original extension are still used: if a profile has no avatar and an avatar for its
  name (or a former name) exists, it is adopted into the profile.
- Uploaded avatars are stored as image files on the SillyTavern server (`user/images/rpg-companion-npcs/`) instead
  of inside the chat file. If the upload is not possible, the image is stored as before.
- In the NPC window an avatar can be uploaded, removed or regenerated (with the existing avatar generator).
- Avatars are never sent to the model.

### Regenerating an avatar

**Regenerate** in the NPC window does not replace the avatar right away. The model writes an image prompt, the image
generation of SillyTavern creates a new image, and then a comparison opens:

- **Left:** the current avatar with **Keep current**.
- **Right:** the new image with **Use new** below it and two buttons above it:
  - **Retry** creates another image from the same image prompt (no new request to the model). The new image replaces
    the previous one on the right.
  - **Edit prompt** shows the image prompt exactly as it is sent to the image generation. Change it and click
    **Send & retry**. The edited prompt is used for all further retries while the comparison is open.
- The edited prompt is **temporary**: it is not saved in the settings, the prompt settings or the chat. The next
  **Regenerate** (for this or another NPC) starts with the normal prompt settings again.
- Until you choose, nothing changes. **×** and Escape keep the current avatar, like **Keep current**.
- New images you do not use are deleted from the SillyTavern server. The current avatar is never deleted.
- SillyTavern still adds the prefix and negative prompt of its image generation settings and replaces macros such as
  `{{user}}` in the prompt. Characters like `|` are sent as text and do not start another slash command.

## NPCs tab and the "All NPCs" window

With **Show NPCs in Own Tab** the Present Characters section moves into its own **NPCs** tab (desktop and mobile).
The tab is only shown while Present Characters is enabled. In the own tab the character cards show their whole
text; the section scrolls as a whole.

The **All NPCs** button in this tab opens the window with all NPCs of the chat. It is available while NPC Profiles
are active.

- **List:** present NPCs first, then by last appearance, with avatar, name, last seen message and locations.
- **Details of an NPC:**
  - edit name, emoji, all tracked fields (also the hidden ones), stats and relationship,
  - avatar: upload, remove, regenerate (with a comparison of the current and the new image, see
    [Regenerating an avatar](#regenerating-an-avatar)),
  - memories: create now, edit, delete,
  - locations where the NPC was met,
  - **Merge:** merge another NPC into this one, e.g. when the model created a duplicate under another name. This NPC
    keeps its id and name; names, memories and locations are combined and empty fields are filled from the other
    NPC, which is removed,
  - **Delete NPC** with all its memories.
- **Locations:** rename a location, merge two locations, see the NPCs met there.

Changes are stored on the latest AI message of the chat. A chat without AI message shows the window read-only.
Empty values never clear a stored value; they are ignored with a notice.

## Editing in the panel

While NPC Profiles are active, inline edits in the Present Characters panel (name, emoji, fields, stats,
relationship) are stored in the profile.

- The **×** of a character card only takes the NPC out of the scene. The profile stays (and its memory is written);
  deleting is done in the NPC window.
- **Add character** creates a profile that is present immediately.

## Swipes, chats and presets

- Profiles, memories and the location register are stored **per chat** and **per message and swipe**, like the
  other trackers. Swiping, regenerating or deleting messages shows the state belonging to that point of the chat.
- A memory is stored for the message that triggered it, even if you swiped in the meantime. If that message no
  longer exists, the result is dropped.
- A chat that already contains Present Characters data from before the feature starts its profiles from the last
  stored characters.
- The settings except **Show NPCs in Own Tab** belong to the tracker preset.
- NPCs are not shared between chats.

## Tips

- Give NPCs distinct names. NPCs are recognised by name only; if the model returns an NPC under another name, merge
  both in the NPC window.
- Keep the Info Box Location widget on to use the location register, and use consistent location names.
- Custom fields of Present Characters work together with the default fields. Use a field with the same name (e.g.
  `Appearance`) to change its instruction, or disable it to stop tracking it.
- With many NPCs, use the own NPCs tab and the All NPCs window to keep an overview.

## Troubleshooting

| Problem | Cause / solution |
|---|---|
| NPCs are not kept | Check that **Enable NPC Profiles** is on in the preset and the generation mode is Separate or External. |
| "All NPCs" button is disabled | NPC Profiles are not active (switched off, or Together mode). |
| The same NPC exists twice | The model returned it under another name. Merge the two NPCs in the window. |
| No memories are written | Check `memory.enabled` in the preset. A failed memory request shows a warning; it is retried with the next trigger or via **Create memory now**. |
| "has nothing new to remember" | The NPC has no open appearance since its last memory. |
| No location hints | The Info Box Location widget is off, or the location is a placeholder such as `Unknown`. |
| Changes in the window cannot be saved | The chat needs at least one AI message. |
| **Regenerate** only shows a warning | No image could be created. Check that SillyTavern's image generation is set up and its backend is running. |
| The new image ignores parts of the edited prompt | SillyTavern adds its own prefix and negative prompt; check its image generation settings. |
