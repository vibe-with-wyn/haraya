import '@testing-library/jest-dom';
import { webcrypto } from 'node:crypto';

// Polyfill Web Crypto API in jsdom environment
if (!globalThis.crypto) {
  globalThis.crypto = webcrypto;
} else if (!globalThis.crypto.subtle) {
  globalThis.crypto.subtle = webcrypto.subtle;
}

// Polyfill URL object URL helpers for testing downloads
if (!globalThis.URL.createObjectURL) {
  globalThis.URL.createObjectURL = () => 'blob:mock-url';
}
if (!globalThis.URL.revokeObjectURL) {
  globalThis.URL.revokeObjectURL = () => {};
}

// Polyfill Blob.prototype.text / File.prototype.text and arrayBuffer for jsdom
Blob.prototype.text = function () {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(this);
  });
};

Blob.prototype.arrayBuffer = function () {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsArrayBuffer(this);
  });
};

if (typeof File !== 'undefined') {
  File.prototype.text = Blob.prototype.text;
  File.prototype.arrayBuffer = Blob.prototype.arrayBuffer;
}
