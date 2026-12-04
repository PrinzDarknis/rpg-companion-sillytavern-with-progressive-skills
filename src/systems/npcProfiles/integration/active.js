/**
 * NPC Profiles — is the feature active for the current settings? Active only in separate/external mode, while
 * Present Characters tracking is on and the preset's master switch `presentCharacters.profiles.enabled` is set.
 */
import { extensionSettings } from '../../../core/state.js';
import { isPresentCharactersEnabled } from '../../../utils/presentCharacters.js';
import { buildNpcSchema } from '../ai/index.js';
import { normalizeProfilesConfig } from '../model/index.js';

/** @returns {object} Normalized profiles configuration of the active preset. */
export function getProfilesConfig() {
    return normalizeProfilesConfig(extensionSettings.trackerConfig?.presentCharacters?.profiles);
}

/** @returns {boolean} */
export function isNpcProfilesActive() {
    const mode = extensionSettings.generationMode;
    return (mode === 'separate' || mode === 'external')
        && isPresentCharactersEnabled()
        && getProfilesConfig().enabled;
}

/**
 * Location register (spec §12): active while the feature is active, `profiles.locations.enabled` is set and the Info
 * Box with its `location` widget is shown (the source of the location).
 * @returns {boolean}
 */
export function isNpcLocationsActive() {
    return isNpcProfilesActive()
        && getProfilesConfig().locations.enabled
        && Boolean(extensionSettings.showInfoBox)
        && Boolean(extensionSettings.trackerConfig?.infoBox?.widgets?.location?.enabled);
}

/** @returns {object} Tracker contract schema of the active preset (see buildNpcSchema). */
export function getNpcSchema() {
    return buildNpcSchema(extensionSettings.trackerConfig?.presentCharacters);
}
