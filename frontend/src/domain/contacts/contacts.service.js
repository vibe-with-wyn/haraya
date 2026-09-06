const STORAGE_KEY_PLURAL = 'haraya_trusted_contacts';
const STORAGE_KEY_LEGACY = 'haraya_trusted_contact';

export const ContactsService = {
  /**
   * Retrieves all trusted emergency contacts, migrating legacy single contact if needed.
   * @returns {Array<{ id: string, name: string, phone: string, relationship?: string }>}
   */
  getContacts: () => {
    try {
      const savedList = localStorage.getItem(STORAGE_KEY_PLURAL);
      if (savedList) {
        const parsed = JSON.parse(savedList);
        if (Array.isArray(parsed)) return parsed;
      }

      // Check legacy single contact
      const legacy = localStorage.getItem(STORAGE_KEY_LEGACY);
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        if (parsedLegacy && (parsedLegacy.name || parsedLegacy.phone)) {
          const migrated = [{
            id: 'contact-' + Date.now(),
            name: parsedLegacy.name || 'Primary Contact',
            phone: parsedLegacy.phone || '',
            relationship: 'Primary'
          }];
          localStorage.setItem(STORAGE_KEY_PLURAL, JSON.stringify(migrated));
          return migrated;
        }
      }
    } catch (e) {
      console.error('Failed to load contacts:', e);
    }
    return [];
  },

  /**
   * Persists the contacts list to storage and updates legacy fallback.
   * @param {Array} contacts
   */
  saveContacts: (contacts) => {
    try {
      localStorage.setItem(STORAGE_KEY_PLURAL, JSON.stringify(contacts));
      if (contacts.length > 0) {
        localStorage.setItem(STORAGE_KEY_LEGACY, JSON.stringify(contacts[0]));
      } else {
        localStorage.removeItem(STORAGE_KEY_LEGACY);
      }
    } catch (e) {
      console.error('Failed to save contacts:', e);
    }
  },

  /**
   * Constructs an SMS scheme URI supporting single or multiple recipient numbers.
   * @param {Array<{ phone: string }>} contacts
   * @param {string} message
   * @returns {string}
   */
  buildSmsUri: (contacts, message) => {
    if (!contacts || contacts.length === 0) {
      return `sms:911?body=${encodeURIComponent(message)}`;
    }

    const cleanPhones = contacts
      .map((c) => c.phone.replace(/[^0-9+]/g, ''))
      .filter(Boolean);

    if (cleanPhones.length === 0) {
      return `sms:911?body=${encodeURIComponent(message)}`;
    }

    // Comma-separated phone numbers for multi-recipient SMS
    const phoneList = cleanPhones.join(',');
    return `sms:${phoneList}?body=${encodeURIComponent(message)}`;
  }
};
