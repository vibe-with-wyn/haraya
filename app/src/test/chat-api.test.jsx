import { describe, it, expect, vi, beforeEach } from 'vitest';
import handler from '../../api/chat.js';

describe('Chat API Handler (/api/chat)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    process.env.GEMINI_API_KEY = 'test-fake-key';
  });

  const createMockRes = () => {
    const res = {
      statusCode: 200,
      headers: {},
      data: null,
      setHeader: vi.fn((key, val) => { res.headers[key] = val; }),
      status: vi.fn((code) => { res.statusCode = code; return res; }),
      json: vi.fn((payload) => { res.data = payload; return res; }),
      end: vi.fn(() => res)
    };
    return res;
  };

  it('handles OPTIONS request with CORS headers', async () => {
    const req = { method: 'OPTIONS' };
    const res = createMockRes();

    await handler(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.setHeader).toHaveBeenCalledWith('Access-Control-Allow-Origin', '*');
  });

  it('rejects missing prompt with 400', async () => {
    const req = { method: 'POST', body: { prompt: '' } };
    const res = createMockRes();

    await handler(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.data.error).toBe('Prompt is required');
  });

  it('sends maxOutputTokens 1200 and passes conversation history to Gemini', async () => {
    let capturedPayload = null;
    let capturedUrl = null;

    globalThis.fetch = vi.fn().mockImplementation(async (url, options) => {
      capturedUrl = url;
      capturedPayload = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          candidates: [
            {
              finishReason: 'STOP',
              content: {
                parts: [
                  { thought: true, text: 'Internal reasoning tokens' },
                  { text: '1. If in physical danger, immediately call 911 or PNP 177.\n2. Under RA 9262, you can obtain a Barangay Protection Order.' }
                ]
              }
            }
          ]
        })
      };
    });

    const req = {
      method: 'POST',
      body: {
        prompt: 'what should i do im being threatened',
        language: 'en',
        history: [
          { role: 'user', text: 'help' },
          { role: 'model', text: 'You are safe here.' }
        ]
      }
    };
    const res = createMockRes();

    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.data.source).toBe('gemini-online');
    // Ensure thoughts were filtered out and real advice preserved
    expect(res.data.reply).not.toContain('Internal reasoning tokens');
    expect(res.data.reply).toContain('RA 9262');
    expect(res.data.reply).toContain('Barangay Protection Order');

    // Verify generationConfig has ample 2500 tokens
    expect(capturedPayload.generationConfig.maxOutputTokens).toBe(2500);

    // Verify history was properly passed in contents
    expect(capturedPayload.contents).toHaveLength(3);
    expect(capturedPayload.contents[0].parts[0].text).toBe('help');
    expect(capturedPayload.contents[1].parts[0].text).toBe('You are safe here.');
    expect(capturedPayload.contents[2].parts[0].text).toContain('what should i do im being threatened');
  });

  it('returns appropriate 1-tap actions based on keywords', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Legal advice' }] } }]
      })
    });

    const req = {
      method: 'POST',
      body: { prompt: 'my ex is blackmailing me with my private photo' }
    };
    const res = createMockRes();

    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.data.actions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ label: 'Save Proof to Locker' }),
        expect.objectContaining({ label: 'Open StopNCII.org' }),
        expect.objectContaining({ label: 'Call PNP Cybercrime (177)' })
      ])
    );
  });

  it('rotates to fallback API key when first key hits 429 quota limit', async () => {
    process.env.GEMINI_API_KEY = 'primary-rate-limited-key';
    process.env.GEMINI_API_KEY_2 = 'secondary-working-key';

    globalThis.fetch = vi.fn().mockImplementation(async (url) => {
      if (url.includes('primary-rate-limited-key')) {
        return {
          ok: false,
          status: 429,
          text: async () => 'Quota exceeded'
        };
      }
      return {
        ok: true,
        json: async () => ({
          candidates: [{ content: { parts: [{ text: 'Fallback key succeeded.' }] } }]
        })
      };
    });

    const req = {
      method: 'POST',
      body: { prompt: 'help me with harassment' }
    };
    const res = createMockRes();

    await handler(req, res);

    delete process.env.GEMINI_API_KEY_2;

    expect(res.statusCode).toBe(200);
    expect(res.data.source).toBe('gemini-online');
    expect(res.data.reply).toBe('Fallback key succeeded.');
    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
  });

  it('returns urgent crisis hotlines when Gemini safety filter returns empty parts', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{ finishReason: 'SAFETY', content: { parts: [] } }]
      })
    });

    const req = {
      method: 'POST',
      body: { prompt: 'he has a knife and is trying to assault me' }
    };
    const res = createMockRes();

    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.data.reply).toContain('911');
    expect(res.data.reply).toContain('177');
    expect(res.data.actions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ label: 'Call 911 Emergency', href: 'tel:911' }),
        expect.objectContaining({ label: 'One-Tap SOS', tab: 'sos' })
      ])
    );
  });
});
