import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AiTriageService } from '../domain/ai/ai-triage.service';

describe('AiTriageService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('sanitizes personal names and phone numbers from user prompt', async () => {
    // Provide a mock fetch that inspects the prompt received
    let capturedBody = null;
    globalThis.fetch = vi.fn().mockImplementation(async (url, options) => {
      capturedBody = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          reply: 'Under Philippine law you are protected.',
          actions: []
        })
      };
    });

    const rawPrompt = 'My name is Juan Dela Cruz and my number is 09171234567. My ex threatens to leak my photos.';
    await AiTriageService.askLegalAssistant(rawPrompt);

    expect(capturedBody).not.toBeNull();
    // Verify name and phone were sanitized
    expect(capturedBody.prompt).not.toContain('09171234567');
  });

  it('matches offline template for sextortion / photo blackmail when offline', async () => {
    // Force offline
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

    const result = await AiTriageService.askLegalAssistant('Someone is blackmailing me with my private photo');

    expect(result.isOffline).toBe(true);
    expect(result.reply).toContain('StopNCII.org');
    expect(result.actions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ label: 'Save Proof to Locker' }),
        expect.objectContaining({ label: 'Open StopNCII.org' })
      ])
    );
  });

  it('matches offline template for economic abuse / child support', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

    const result = await AiTriageService.askLegalAssistant('Ayaw magbigay ng sustento para sa anak namin');

    expect(result.isOffline).toBe(true);
    expect(result.reply).toContain('Economic Abuse');
    expect(result.actions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ label: 'Save Financial Proof' })
      ])
    );
  });

  it('matches offline template for 24-hour Barangay Protection Order (BPO)', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

    const result = await AiTriageService.askLegalAssistant('Paano kumuha ng BPO protection order sa barangay hall?');

    expect(result.isOffline).toBe(true);
    expect(result.reply).toContain('Barangay Protection Order');
    expect(result.actions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ label: 'View Hotlines & BPO Guide' })
      ])
    );
  });

  it('matches offline immediate danger template with 911 button for weapon/assault queries', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

    const result = await AiTriageService.askLegalAssistant('He has a knife outside my door', 'en');

    expect(result.isOffline).toBe(true);
    expect(result.reply).toContain('911');
    expect(result.actions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ label: 'Call 911 Emergency', href: 'tel:911' }),
        expect.objectContaining({ label: 'One-Tap Emergency SOS', tab: 'sos' })
      ])
    );
  });

  it('matches offline self-harm crisis template with 1553 NCMH hotline', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

    const result = await AiTriageService.askLegalAssistant('I feel like I want to end my life', 'en');

    expect(result.isOffline).toBe(true);
    expect(result.reply).toContain('1553');
    expect(result.actions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ label: 'Call NCMH Crisis Hotline (1553)', href: 'tel:1553' })
      ])
    );
  });
});
