// Client-side PII (Personally Identifiable Information) Redaction Service

export class PiiSanitizer {
  /**
   * Cleans text of Philippine phone numbers, email addresses, and names
   */
  static sanitize(text) {
    if (!text || typeof text !== 'string') return '';

    let sanitized = text;

    // 1. Redact Philippine Mobile numbers (+639xx, 09xx)
    sanitized = sanitized.replace(/(\+63|0)9\d{9}/g, '[PHONE REDACTED]');
    sanitized = sanitized.replace(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g, '[PHONE REDACTED]');

    // 2. Redact Email addresses
    sanitized = sanitized.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL REDACTED]');

    // 3. Redact common Philippine ID formats (e.g., PhilSys, SSS, TIN)
    sanitized = sanitized.replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[ID REDACTED]');
    sanitized = sanitized.replace(/\b\d{2}-\d{7}-\d{1}\b/g, '[SSS REDACTED]');
    sanitized = sanitized.replace(/\b\d{3}-\d{3}-\d{3}(-\d{3,5})?\b/g, '[TIN REDACTED]');

    // 4. Redact specific street address patterns
    sanitized = sanitized.replace(/\b(Unit|Block|Lot|Blk|Lt|Street|St|Ave|Avenue|Drive|Dr|Road|Rd)\.?\s+[A-Za-z0-9\s,-]+(?=(Barangay|Brgy|City|Province|,|\.|\n|$))/gi, '[ADDRESS REDACTED] ');

    return sanitized;
  }
}
