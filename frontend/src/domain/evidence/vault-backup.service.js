import { CryptoService } from '../crypto/crypto.service';

/**
 * VaultBackupService
 * Zero-knowledge AES-256-GCM encrypted vault packaging for survivor evidence records.
 * Packages all photos, voice recordings, documents, and integrity hashes into an
 * unreadable encrypted .haraya envelope.
 */
export class VaultBackupService {
  /**
   * Creates an encrypted .haraya vault package
   * @param {Array} items - Array of evidence records
   * @param {string} pin - Secret passcode chosen by user
   * @returns {Promise<string>} JSON string of the encrypted envelope
   */
  static async createEncryptedVault(items, pin) {
    if (!pin || pin.trim().length < 4) {
      throw new Error('Secret passcode must be at least 4 characters.');
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('No evidence items to export in vault.');
    }

    const salt = CryptoService.generateSalt();
    const key = await CryptoService.deriveKeyFromPin(pin.trim(), salt);

    const payload = {
      app: 'Haraya_Security_Vault',
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      totalRecords: items.length,
      items: items
    };

    const payloadString = JSON.stringify(payload);
    const encryptedData = await CryptoService.encryptData(key, payloadString);

    const envelope = {
      format: 'HARAYA_ENCRYPTED_VAULT_V2',
      algorithm: 'AES-256-GCM',
      pbkdf2Iterations: 100000,
      salt: salt,
      iv: encryptedData.iv,
      ciphertext: encryptedData.ciphertext,
      recordCount: items.length,
      exportedAt: payload.exportedAt
    };

    return JSON.stringify(envelope, null, 2);
  }

  /**
   * Decrypts and unpacks a .haraya vault package
   * @param {string|object} fileContent - Raw content of the .haraya vault file
   * @param {string} pin - Secret passcode entered by user
   * @returns {Promise<Array>} Decrypted array of evidence records
   */
  static async decryptAndRestoreVault(fileContent, pin) {
    if (!pin || pin.trim().length < 4) {
      throw new Error('Please enter a valid secret passcode (minimum 4 characters).');
    }

    let envelope;
    try {
      envelope = typeof fileContent === 'string' ? JSON.parse(fileContent) : fileContent;
    } catch {
      throw new Error('Invalid vault file format. The file is corrupted or not a valid Haraya vault.');
    }

    if (!envelope || !envelope.salt || !envelope.iv || !envelope.ciphertext) {
      throw new Error('Invalid vault structure. Missing cryptographic parameters.');
    }

    try {
      const key = await CryptoService.deriveKeyFromPin(pin.trim(), envelope.salt);
      const decryptedJsonString = await CryptoService.decryptData(key, {
        iv: envelope.iv,
        ciphertext: envelope.ciphertext
      });

      const parsedPayload = JSON.parse(decryptedJsonString);
      if (!parsedPayload || !Array.isArray(parsedPayload.items)) {
        throw new Error('Decrypted vault payload is invalid.');
      }

      return parsedPayload.items;
    } catch (err) {
      console.error('Decryption failed:', err);
      throw new Error('Decryption failed. Incorrect passcode or corrupted vault file.');
    }
  }
}
