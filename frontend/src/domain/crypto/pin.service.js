const DEFAULT_CONFIG = {
  alias: 'Survivor',
  masterPin: '9262',         // Secret code in Notes search bar -> Unlocks Crisis Dashboard
  lockoutCode: '9999',       // Emergency code -> Triggers Temporary Lockout ("Bricked") Mode
  lockoutDurationHours: 4,   // Lockout duration in hours (1, 4, 12, 24)
  isCustomized: false,
  createdAt: new Date().toISOString()
};

const STORAGE_KEY = 'haraya_pin_config';
const LOCKOUT_KEY = 'haraya_lockout_until';

export class PinService {
  /**
   * Retrieves the current active PIN configuration (or defaults if not configured)
   */
  static getPinConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Failed to load PIN configuration:', e);
    }
    return { ...DEFAULT_CONFIG };
  }

  /**
   * Saves or updates the user's PIN configuration
   */
  static savePinConfig({ alias, masterPin, lockoutCode, lockoutDurationHours }) {
    const current = this.getPinConfig();
    const updated = {
      ...current,
      alias: alias?.trim() || current.alias,
      masterPin: (masterPin || current.masterPin).trim(),
      lockoutCode: (lockoutCode || current.lockoutCode || '9999').trim(),
      lockoutDurationHours: Number(lockoutDurationHours || current.lockoutDurationHours || 4),
      isCustomized: true,
      updatedAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save PIN configuration:', e);
    }

    return updated;
  }

  /**
   * Checks if the app is currently in Temporary Lockout mode
   * @returns {boolean}
   */
  static isLockedOut() {
    try {
      const until = Number(localStorage.getItem(LOCKOUT_KEY) || 0);
      return until > Date.now();
    } catch (e) {
      return false;
    }
  }

  /**
   * Gets the timestamp when the current lockout expires
   * @returns {number}
   */
  static getLockoutUntil() {
    try {
      return Number(localStorage.getItem(LOCKOUT_KEY) || 0);
    } catch (e) {
      return 0;
    }
  }

  /**
   * Triggers the temporary lockout for a specified number of hours
   * @param {number} [hours]
   */
  static triggerLockout(hours) {
    const config = this.getPinConfig();
    const durationHours = hours || config.lockoutDurationHours || 4;
    const until = Date.now() + durationHours * 60 * 60 * 1000;
    try {
      localStorage.setItem(LOCKOUT_KEY, until.toString());
    } catch (e) {
      console.error('Failed to set lockout:', e);
    }
    return until;
  }

  /**
   * Clears an active lockout (used for master reset)
   */
  static clearLockout() {
    try {
      localStorage.removeItem(LOCKOUT_KEY);
    } catch (e) {
      console.error('Failed to clear lockout:', e);
    }
  }

  /**
   * Verifies an input search string against configured PINs
   * @param {string} input - Raw string from search input
   * @returns {'master' | 'lockout' | 'locked_out' | null}
   */
  static verifyPin(input) {
    if (this.isLockedOut()) {
      return 'locked_out';
    }

    const trimmed = (input || '').trim();
    if (!trimmed) return null;

    const config = this.getPinConfig();

    if (trimmed === config.masterPin) return 'master';
    if (trimmed === config.lockoutCode) {
      this.triggerLockout(config.lockoutDurationHours);
      return 'lockout';
    }

    return null;
  }

  /**
   * Resets PIN configuration back to default codes
   */
  static resetToDefaults() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LOCKOUT_KEY);
    } catch (e) {
      console.error('Failed to reset PIN configuration:', e);
    }
    return { ...DEFAULT_CONFIG };
  }
}
