const STORAGE_KEY_PLURAL = 'haraya_trusted_contacts';
const STORAGE_KEY_LEGACY = 'haraya_trusted_contact';

export const ContactsService = {
  /**
   * Detects if the client is running on an Apple device (iOS / Safari / macOS)
   * @returns {boolean}
   */
  isAppleDevice: () => {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || navigator.vendor || (typeof window !== 'undefined' ? window.opera : '');
    return /iPad|iPhone|iPod|Macintosh/i.test(ua) && !(typeof window !== 'undefined' && window.MSStream);
  },

  /**
   * Retrieves all trusted emergency contacts, migrating legacy single contact if needed.
   * @returns {Array<{ id: string, name: string, phone: string, relationship?: string, messengerHandle?: string, viberNumber?: string, whatsappNumber?: string, telegramHandle?: string }>}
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
   * Formats a local Philippine phone number to international E.164 format (e.g. 09171234567 -> 639171234567)
   * @param {string} phone
   * @returns {string}
   */
  formatInternationalPhone: (phone) => {
    if (!phone) return '';
    const clean = phone.replace(/[^0-9]/g, '');
    if (clean.startsWith('09') && clean.length === 11) {
      return '63' + clean.slice(1);
    }
    if (clean.startsWith('63') && clean.length === 12) {
      return clean;
    }
    return clean;
  },

  /**
   * Constructs an OS-smart SMS scheme URI.
   * Uses &body= on iOS and ?body= on Android/Desktop to ensure pre-filled text opens reliably.
   * @param {Array|string|object} target - single phone string, single contact object, or array of contacts
   * @param {string} message - pre-filled emergency distress text
   * @returns {string}
   */
  buildSmsUri: (target, message) => {
    const isApple = ContactsService.isAppleDevice();
    const separator = isApple ? '&body=' : '?body=';
    const encodedBody = encodeURIComponent(message || '');

    if (!target) {
      return `sms:911${separator}${encodedBody}`;
    }

    // If single phone string
    if (typeof target === 'string') {
      const cleanPhone = target.replace(/[^0-9+]/g, '');
      return `sms:${cleanPhone || '911'}${separator}${encodedBody}`;
    }

    // If single contact object
    if (!Array.isArray(target) && typeof target === 'object') {
      const cleanPhone = (target.phone || '').replace(/[^0-9+]/g, '');
      return `sms:${cleanPhone || '911'}${separator}${encodedBody}`;
    }

    // If array of contacts
    if (Array.isArray(target)) {
      if (target.length === 0) {
        return `sms:911${separator}${encodedBody}`;
      }

      const cleanPhones = target
        .map((c) => (c.phone || '').replace(/[^0-9+]/g, ''))
        .filter(Boolean);

      if (cleanPhones.length === 0) {
        return `sms:911${separator}${encodedBody}`;
      }

      // iOS does not reliably support comma-separated multi-recipient SMS URIs; use primary contact on Apple
      const phoneList = isApple ? cleanPhones[0] : cleanPhones.join(',');
      return `sms:${phoneList}${separator}${encodedBody}`;
    }

    return `sms:911${separator}${encodedBody}`;
  },

  /**
   * Constructs a Facebook Messenger direct chat link (m.me).
   * Works on mobile Free Data/Wi-Fi without cellular load.
   * @param {string} handleOrUrl
   * @returns {string|null}
   */
  buildMessengerUri: (handleOrUrl) => {
    if (!handleOrUrl) return null;
    const clean = handleOrUrl.trim();
    if (clean.startsWith('http://') || clean.startsWith('https://')) {
      return clean;
    }
    const cleanHandle = clean.replace(/^@/, '').replace(/^m\.me\//, '');
    return `https://m.me/${cleanHandle}`;
  },

  /**
   * Constructs a WhatsApp direct chat link (wa.me) with pre-filled message.
   * @param {string} phone
   * @param {string} message
   * @returns {string|null}
   */
  buildWhatsAppUri: (phone, message) => {
    if (!phone) return null;
    const intlPhone = ContactsService.formatInternationalPhone(phone);
    if (!intlPhone) return null;
    const encoded = encodeURIComponent(message || '');
    return `https://wa.me/${intlPhone}?text=${encoded}`;
  },

  /**
   * Constructs a Viber chat link with pre-filled text.
   * @param {string} phone
   * @param {string} message
   * @returns {string|null}
   */
  buildViberUri: (phone, message) => {
    if (!phone) return null;
    const cleanPhone = phone.replace(/[^0-9+]/g, '');
    if (!cleanPhone) return null;
    // Viber mobile deep-link scheme
    return `viber://chat?number=${cleanPhone}`;
  },

  /**
   * Constructs a Telegram chat link with pre-filled text.
   * @param {string} handle
   * @param {string} message
   * @returns {string|null}
   */
  buildTelegramUri: (handle, message) => {
    if (!handle) return null;
    const clean = handle.trim().replace(/^@/, '').replace(/^t\.me\//, '');
    if (!clean) return null;
    const encoded = encodeURIComponent(message || '');
    return `https://t.me/${clean}?text=${encoded}`;
  }
};
