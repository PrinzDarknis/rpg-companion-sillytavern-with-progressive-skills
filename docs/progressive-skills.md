# Progressive Skills

Progressive Skills is an additional tracker of this extended RPG Companion version. It manages individually
configured skills of the user's character that grow naturally through play: by practice, training, study or
achievements in the story.

It is independent of the classic **Skills Section** of the User Stats. Both can be enabled at the same time; the
classic Skills Section keeps working exactly as before.

**Core principle:** the AI only interprets the roleplay and proposes *changes* ("+3 XP for Swordsmanship because …").
The extension validates, calculates, applies and stores every numeric value. The AI never sets final values,
XP balances or level-ups.

## Contents

- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Concepts](#concepts)
- [Settings](#settings)
- [XP thresholds and formulas](#xp-thresholds-and-formulas)
- [Progression rules](#progression-rules)
- [Free skill points](#free-skill-points)
- [Dashboard](#dashboard)
- [Import and export of skill groups](#import-and-export-of-skill-groups)
- [Swipes, chats and presets](#swipes-chats-and-presets)
- [Tips](#tips)
- [Troubleshooting](#troubleshooting)

## Requirements

- Generation mode **Separate** or **External**. In **Together** mode Progressive Skills is not used (no prompt,
  no updates); existing data is kept.
- A model that reliably follows structured output instructions (see "Recommended Models" in the extension panel).

## Quick start

1. Open **Tracker Settings** (Edit Trackers) and switch to the **Progressive Skills** tab.
2. Check **Enable Progressive Skills**.
3. Enter a name under **Skills** and click **Add skill**.
4. Fill in at least the **Growth condition**, for example
   `1–2 XP per training session; 3 XP for a won duel`.
5. Click **Save & Apply**.
6. Play. After every tracker update the dashboard shows the new values, and a short toast lists the changes,
   e.g. `Swordsmanship +5 XP · Climbing +12 XP, +1 Lv. · +1 Point(s)`.

## Concepts

| Term | Meaning |
|---|---|
| Skill | One configured entry with name, value and maximum |
| Value / Maximum | Current skill value (whole number) and its upper limit |
| Growth condition | Natural-language rule that tells the AI when and how much the skill (or its XP) grows |
| XP progression | Optional per skill: the AI awards XP, the extension turns XP into levels |
| Direct growth | Skill without XP progression: the AI proposes a direct increase of the value |
| XP threshold | XP needed for the next level; a number or a formula |
| Free skill points | Optional global pool of points that can be spent on any skill |
| Group | Optional label that groups skills in the dashboard and the editor (display only, never sent to the AI) |

## Settings

All Progressive Skills settings are part of the **tracker preset** (Tracker Settings → Progressive Skills tab) and
are saved with **Save & Apply**. Invalid input is marked in the editor and blocks saving until it is fixed.

### General

| Setting | Default | Description |
|---|---|---|
| Enable Progressive Skills | off | Master switch. When off, nothing is sent to the AI and no updates are applied; configuration and chat data are kept. |
| Include skill descriptions in the chat context | off | Also sends the skill descriptions with the current values to the roleplay model. Helps the AI use skills accurately in the story, but costs tokens. The values are always sent. |
| Show in own "Skills" tab | off | Moves the dashboard section from the Status tab into its own **Skills** tab (useful with many skills). |
| Max. change per update | 1000 | Upper limit for a single XP gain, direct increase or point gain proposed by the model. Larger proposals are rejected. |

### Free Skill Points

| Setting | Description |
|---|---|
| Enable Free Skill Points | Enables the global point pool |
| Start points | Points a chat starts with |
| Maximum (empty = no maximum) | Optional upper limit of the pool |
| Growth condition | When and how many points are earned, e.g. `1 point for each passed exam or completed quest` |

### Skills

Each skill card is collapsible; its header shows the name and `+ XP` when XP progression is on. Fields:

| Field | Description |
|---|---|
| Name | Display name; must not be empty and should be unique (duplicates are rejected because they are ambiguous to the AI) |
| Group | Optional, e.g. `Combat`. Existing groups are suggested, free input is allowed |
| Description | Short explanation of what the skill covers |
| Start value | Value in chats that have no Progressive Skills data yet (0 … maximum) |
| Maximum value | Upper limit, greater than 0 (default 100) |
| Growth condition | Required. With XP progression: when XP is awarded and how much. Without: when the skill itself increases and by how much |
| XP progression | On by default for new skills |
| Start XP | XP in chats without Progressive Skills data (XP progression only) |
| XP threshold | Number or formula (XP progression only), default `10 + floor(skill / 5)` |

Start values only apply to chats that have no Progressive Skills data yet. The **current** values and XP of a chat
are edited on the dashboard (see [Dashboard](#dashboard)).

Every skill has a stable internal ID (shown in the card). Renaming a skill keeps its ID and therefore its progress.

### Display setting

In the extension settings (Display) the option **Show Progressive Skills Update Toast** (default on) switches the
compact change toast after each tracker update on or off. Rejected proposals are never listed in the toast.

## XP thresholds and formulas

The XP threshold is either a fixed positive number (`12`) or a formula. Formulas are evaluated by a small built-in
calculator; no code is executed.

- **Variables:** `skill` (current value), `maxSkill` (maximum value), `xp` (current XP)
- **Operators:** `+ - * / %` and parentheses `( )`
- **Functions:** `floor`, `ceil`, `round`, `min`, `max`

Examples:

```text
12
10 + floor(skill / 5)
ceil(skill * 0.2) + 5
max(5, skill / 2)
```

The editor checks formulas while typing and shows every problem as **Error** (formula unusable, e.g. unknown
function, missing parenthesis, division by zero, result not positive) or **Warning** (recoverable, e.g. unknown
variable counted as 0). The result must be a positive number for every possible skill value.

If a saved formula ever becomes invalid, values and XP are kept: XP keeps accumulating, but level-ups are suspended
until the formula is fixed. The dashboard shows a notice for the affected skill.

## Progression rules

All calculations happen in the extension:

- **XP gain:** the proposed XP is added. As long as the XP reaches the threshold and the skill is below its maximum,
  the value increases by 1 and the threshold is subtracted (overflow is kept). The threshold is re-evaluated after
  every level-up, so one large gain can produce several levels.
  Example: value 23, XP 8, gain 10, threshold 12 → value 24, XP 6.
- **Direct growth** (skill without XP progression): the proposed increase is added to the value.
- **Maximum:** a skill never exceeds its maximum. A maxed skill receives no more XP, direct growth or points, its XP
  is set to 0 and it is marked as **Maxed**.
- **Limits:** proposals above **Max. change per update**, for unknown skills, with non-positive amounts or for maxed
  skills are rejected as a whole; nothing is applied partially.
- **Switching XP progression off** keeps the stored XP and threshold; switching it on again continues from there.
- The AI is instructed not to award progress merely because a skill was mentioned, and not to invent events.

## Free skill points

- The AI may propose points earned according to the growth condition; they are added to the pool (up to the
  optional maximum).
- Points can be spent on **any** skill, with or without XP progression. The value increases by the spent amount.
- **Spending a point resets the XP of that skill to 0.** This is intentional: XP does not carry over after a point
  increase.
- A spend must fit completely: enough points available and the skill must not exceed its maximum. Otherwise nothing
  is spent.

Points are only spent by the user:

- **On the dashboard:** use *Spend free skill points* on a skill, enter the amount and click *Spend*.
- **In the chat:** if you write in your message that you spend points (e.g. "I spend 2 skill points on Climbing"),
  the model may propose the spend. The extension never applies it on its own: a dialog **Spend skill points?** asks
  for confirmation (*Apply* / *Decline*). A proposal that became outdated because the chat changed is not applied.

## Dashboard

The Progressive Skills section appears in the **Status** tab after User Stats, or in its own **Skills** tab if that
option is on. Skills with a group are shown under a small group heading; ungrouped skills come first.

Each skill shows:

- name, value / maximum and a value bar
- status: *XP progression*, *Direct growth* or *Maxed*
- the description (unobtrusive, expandable)
- with XP progression: XP / threshold, an XP bar and the XP remaining to the next level

If free skill points are enabled, the available points are shown at the top.

Manual controls:

- **Edit value and XP:** sets the current value (0 … maximum) and XP of a skill. With XP progression the threshold
  is recalculated; XP is not reset by a manual edit.
- **Spend free skill points:** see above.
- **Edit free skill points:** sets the current point balance.

Manual changes are stored on the latest AI message of the chat, so a chat needs at least one AI message before they
can be saved.

## Import and export of skill groups

In the Progressive Skills tab of the Tracker Settings:

- **Export:** each group section has an export button that saves the skills of that group as a JSON file
  (a plain array of skills, without IDs). Ungrouped skills cannot be exported; give them a group first.
- **Import:** the import button next to the **Skills** heading adds the skills of such a file with new IDs. A name
  that already exists gets a number suffix (`Name 1`, `Name 2`, …). The import only changes the editor; click
  **Save & Apply** to keep it.

This makes it easy to reuse skill sets across presets, characters or with other users.

## Swipes, chats and presets

- Progressive Skills data is stored **per message and swipe**, like the other trackers. Swiping or regenerating
  shows the state belonging to that swipe; deleting messages rolls the state back accordingly.
- Each chat has its own skill values, XP and points. The skill **configuration** (names, conditions, thresholds)
  belongs to the tracker preset; switching the preset changes which skills are tracked.
- Disabling the feature or switching to Together mode keeps all data; it is used again when the feature is active.

## Tips

- Prefer a few meaningful skills (typically 2–5, or several small groups) over many.
- Write concrete growth conditions with amounts, e.g. `1 XP per practice session; 3 XP for a real fight won with the
  sword`. Vague conditions lead to inconsistent awards.
- Use XP progression for skills that grow slowly through repetition; use direct growth for rare, discrete steps
  (e.g. `+1 when a new spell is learned from a teacher`).
- Use **Max. change per update** as a safety net against unrealistic jumps.
- Do not track the same skill both in Progressive Skills and in the classic Skills Section.

## Troubleshooting

| Problem | Cause / solution |
|---|---|
| Skills never change | Check that the feature is enabled and the generation mode is Separate or External. Check that the growth conditions can actually happen in the story. |
| Saving is blocked | A skill has an error (the collapsed card is marked). Open it and fix the marked field or formula. |
| No level-ups despite XP | The threshold formula is invalid (notice on the dashboard). Fix it in the editor; the accumulated XP is processed with the next gain. |
| A proposed change is missing | It was rejected (unknown skill, above *Max. change per update*, skill maxed, not enough points). Rejected proposals are recorded in the change history stored with the message, but not shown in the toast. |
| "There is no message yet that could store the change" | Manual changes need at least one AI message in the chat. |
