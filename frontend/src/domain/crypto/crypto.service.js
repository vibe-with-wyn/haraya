// Web Crypto API Zero-Knowledge Security Service (AES-256-GCM & PBKDF2)

export class CryptoService {
  /**
   * Generates a random cryptographic salt
   */
  static generateSalt() {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    return Array.from(salt).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Converts hex salt string back to Uint8Array
   */
  static hexToUint8Array(hexString) {
    const pairs = hexString.match(/.{1,2}/g) || [];
    return new Uint8Array(pairs.map(byte => parseInt(byte, 16)));
  }

  /**
   * Derives an AES-GCM 256-bit key from user PIN and salt via PBKDF2
   */
  static async deriveKeyFromPin(pin, saltHex) {
    const encoder = new TextEncoder();
    const pinBuffer = encoder.encode(pin);
    const saltBuffer = this.hexToUint8Array(saltHex);

    const baseKey = await window.crypto.subtle.importKey(
      'raw',
      pinBuffer,
      'PBKDF2',
      false,
      ['deriveKey']
    );

    const derivedKey = await window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: saltBuffer,
        iterations: 100000,
        hash: 'SHA-256'
      },
      baseKey,
      {
        name: 'AES-GCM',
        length: 256
      },
      false,
      ['encrypt', 'decrypt']
    );

    return derivedKey;
  }

  /**
   * Encrypts plaintext string or ArrayBuffer using AES-256-GCM
   */
  static async encryptData(key, data) {
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    const dataBuffer = typeof data === 'string' ? encoder.encode(data) : data;

    const encryptedBuffer = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      dataBuffer
    );

    return {
      ciphertext: Array.from(new Uint8Array(encryptedBuffer)),
      iv: Array.from(iv)
    };
  }

  /**
   * Decrypts AES-256-GCM ciphertext
   */
  static async decryptData(key, encryptedObj) {
    const iv = new Uint8Array(encryptedObj.iv);
    const ciphertext = new Uint8Array(encryptedObj.ciphertext);

    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      ciphertext
    );

    const decoder = new TextDecoder();
    return decoder.decode(decryptedBuffer);
  }

  /**
   * Generates SHA-256 digital fingerprint hash for electronic evidence integrity
   */
  static async generateSha256Hash(input) {
    let buffer;
    if (typeof input === 'string') {
      buffer = new TextEncoder().encode(input);
    } else if (input instanceof Blob) {
      buffer = await input.arrayBuffer();
    } else if (input instanceof ArrayBuffer) {
      buffer = input;
    } else if (ArrayBuffer.isView(input)) {
      buffer = input.buffer;
    } else {
      buffer = new TextEncoder().encode(String(input));
    }

    const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
}
