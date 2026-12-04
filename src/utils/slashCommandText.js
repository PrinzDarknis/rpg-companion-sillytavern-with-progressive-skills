/**
 * Text as a literal unnamed argument of a SillyTavern slash command (verified in SillyTavern 1.18): `|` would start
 * the next command, `{{…}}` would be replaced as a macro and `{: … :}` would become a closure. Each of `|`, `{`, `}`
 * is escaped with a backslash; backslashes directly in front of one are doubled so they stay literal. Other
 * backslashes (e.g. `\(` in image prompts) are passed through unchanged.
 * @param {string} text
 * @returns {string}
 */
export function escapeSlashCommandText(text) {
    return String(text ?? '').replace(/(\\*)([|{}])/g, (match, slashes, char) => `${slashes}${slashes}\\${char}`);
}
