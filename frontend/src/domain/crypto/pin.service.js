const DEFAULT_CONFIG = {
  alias: 'Survivor',
  masterPin: '9262',   // RA 9262 Anti-VAWC Act -> Crisis Dashboard
  publicPin: '1470',   // Left column slide -> Public Landing Page
  duressPin: '2580',   // Center column slide -> Decoy Notes
  isCustomized: false,
  createdAt: new Date().toISOString()
};

const STORAGE_KEY = 'haraya_pin_config';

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
  static savePinConfig({ alias, masterPin, publicPin, duressPin }) {
    const current = this.getPinConfig();
    const updated = {
      ...current,
      alias: alias?.trim() || current.alias,
      masterPin: (masterPin || current.masterPin).trim(),
      publicPin: (publicPin || current.publicPin).trim(),
      duressPin: (duressPin || current.duressPin).trim(),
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
   * Verifies an input digit string against configured PINs
   * @param {string} input - Raw string from calculator
   * @returns {'master' | 'public' | 'duress' | null}
   */
  static verifyPin(input) {
    const trimmed = (input || '').trim();
    if (!trimmed) return null;

    const config = this.getPinConfig();

    if (trimmed === config.masterPin) return 'master';
    if (trimmed === config.publicPin) return 'public';
    if (trimmed === config.duressPin) return 'duress';

    return null;
  }

  /**
   * Resets PIN configuration back to default codes
   */
  static resetToDefaults() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error('Failed to reset PIN configuration:', e);
    }
    return { ...DEFAULT_CONFIG };
  }
}
