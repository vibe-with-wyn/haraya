// Zero-Knowledge Client-Side IndexedDB Storage Service for Private Evidence Records
// Provides 500MB+ local capacity with seamless fallback to localStorage and auto-migration.

const DB_NAME = 'HarayaEvidenceLockerDB';
const DB_VERSION = 1;
const STORE_NAME = 'evidence_records';
const LOCAL_STORAGE_KEY_V2 = 'haraya_evidence_items_v2';
const LOCAL_STORAGE_KEY_LEGACY = 'haraya_evidence_items';

/**
 * Initializes and opens the IndexedDB instance
 * @returns {Promise<IDBDatabase>}
 */
const openDatabase = () => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB not supported in this environment.'));
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => {
      resolve(event.target.result);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

export const EvidenceStorageService = {
  /**
   * Retrieves all evidence records, with automatic migration from localStorage if IndexedDB is empty.
   * @returns {Promise<Array<any>>}
   */
  async getAll() {
    try {
      const db = await openDatabase();
      const items = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();

        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });

      if (items && items.length > 0) {
        // Return sorted by most recent first
        return items.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
      }

      // Check for legacy localStorage items to migrate
      const migrated = this.loadFromLocalStorage();
      if (migrated.length > 0) {
        await this.saveAll(migrated);
        return migrated;
      }

      return [];
    } catch (e) {
      console.warn('IndexedDB unavailable, falling back to localStorage:', e);
      return this.loadFromLocalStorage();
    }
  },

  /**
   * Saves or updates a single evidence record
   * @param {object} item
   */
  async save(item) {
    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(item);

        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });

      // Mirror to localStorage for dual redundancy
      this.mirrorToLocalStorage(item);
    } catch (e) {
      console.warn('Failed to save to IndexedDB, fallback saving to localStorage:', e);
      const items = this.loadFromLocalStorage();
      const existingIdx = items.findIndex((i) => i.id === item.id);
      if (existingIdx >= 0) {
        items[existingIdx] = item;
      } else {
        items.unshift(item);
      }
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_V2, JSON.stringify(items));
      } catch (err) {
        console.error('LocalStorage quota error:', err);
      }
    }
  },

  /**
   * Saves multiple evidence records in bulk
   * @param {Array<any>} items
   */
  async saveAll(items) {
    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.clear();
        for (const item of items) {
          store.put(item);
        }
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });

      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_V2, JSON.stringify(items));
      } catch (e) {
        // LocalStorage may exceed quota with large audio/images, but IndexedDB stores them safely
      }
    } catch (e) {
      console.warn('Failed to saveAll to IndexedDB:', e);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_V2, JSON.stringify(items));
      } catch (err) {
        console.error('LocalStorage write error:', err);
      }
    }
  },

  /**
   * Deletes an evidence record by ID
   * @param {string} id
   */
  async delete(id) {
    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(id);

        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      });

      // Remove from localStorage
      const items = this.loadFromLocalStorage().filter((i) => i.id !== id);
      localStorage.setItem(LOCAL_STORAGE_KEY_V2, JSON.stringify(items));
    } catch (e) {
      console.warn('Failed to delete from IndexedDB:', e);
      const items = this.loadFromLocalStorage().filter((i) => i.id !== id);
      localStorage.setItem(LOCAL_STORAGE_KEY_V2, JSON.stringify(items));
    }
  },

  /**
   * Synchronous fallback reader from localStorage
   * @returns {Array<any>}
   */
  loadFromLocalStorage() {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_V2);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      const legacy = localStorage.getItem(LOCAL_STORAGE_KEY_LEGACY);
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        if (Array.isArray(parsedLegacy)) return parsedLegacy;
      }
    } catch (e) {
      console.error('Failed to read from localStorage:', e);
    }
    return [];
  },

  /**
   * Mirrors single item to localStorage
   */
  mirrorToLocalStorage(item) {
    try {
      const items = this.loadFromLocalStorage();
      const existingIdx = items.findIndex((i) => i.id === item.id);
      if (existingIdx >= 0) {
        items[existingIdx] = item;
      } else {
        items.unshift(item);
      }
      localStorage.setItem(LOCAL_STORAGE_KEY_V2, JSON.stringify(items));
    } catch (e) {
      // Ignore localStorage quota errors since IndexedDB handles storage
    }
  }
};
