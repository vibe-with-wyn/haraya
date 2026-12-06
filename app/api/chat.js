// In-memory cached model to avoid re-testing failing models on warm lambdas
let cachedWorkingModel = 'gemini-3.5-flash';

// Candidate model list (Gemini 3.5 Flash first, then 3.6 / 3.8 / latest Flash fallbacks)
const candidateModels = [
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-flash-latest'
];

// Helper to parse body from either pre-parsed object or incoming raw stream
async function parseBody(req) {
  if (req.body) {
    if (typeof req.body === 'string') {
      try { return JSON.parse(req.body); } catch (e) { return {}; }
    }
    return req.body;
  }
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch (e) { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

/**
 * Collect Gemini API keys from environment variables (deduplicated, preserving order).
 * Supports GEMINI_API_KEYS (comma-separated), GEMINI_API_KEY, and GEMINI_API_KEY_2..N.
 */
function getApiKeys() {
  const numberedKeys = Object.keys(process.env)
    .filter((k) => /^GEMINI_API_KEY_\d+$/.test(k))
    .sort((a, b) => Number(a.split('_').pop()) - Number(b.split('_').pop()))
    .map((k) => process.env[k]);

  const raw = [
    ...(process.env.GEMINI_API_KEYS ? process.env.GEMINI_API_KEYS.split(',') : []),
    process.env.GEMINI_API_KEY,
    ...numberedKeys
  ];
  return [...new Set(raw.map((k) => (k || '').trim()).filter(Boolean))];
}

/**
 * Call Gemini generateContent for a specific model and API key with an 8s timeout.
 */
async function callGeminiModel(model, apiKey, payload) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);
  try {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    if (response.ok) {
      return { ok: true, data: await response.json() };
    }
    const text = await response.text();
    return { ok: false, status: response.status, error: text };
  } catch (e) {
    return { ok: false, status: 0, error: e.message };
  } finally {
    clearTimeout(timeoutId);
  }
}

// Vercel Serverless API Function: Google Gemini Legal Triage
export default async function handler(req, res) {
  // 1. CORS Headers for web & PWA
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    return res.status(200).json({ status: 'ok', service: 'Haraya Legal AI Assistant' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const body = await parseBody(req);
  const { prompt, language, history } = body || {};

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const apiKeys = getApiKeys();
  if (apiKeys.length === 0) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY not configured on server',
      fallbackRequired: true
    });
  }

  const SYSTEM_INSTRUCTION = `You are Haraya's automated Emergency Legal Navigator & Incident Triager for women and crisis victims in the Philippines.

YOUR CORE BEHAVIOR & RULES:
1. SPECIFIC & ACTIONABLE FIRST: Directly address the user's exact concern in your very first sentence. Do not repeat generic greetings or breathing exercises if the user is asking a specific urgent question or follow-up. Get straight to practical safety and legal solutions.
2. STRICT PHILIPPINE LEGAL GROUNDING: Cite real Philippine laws based on their situation:
   - Domestic / Physical threats / stalking: RA 9262 (Anti-VAWC), 24-Hour Barangay Protection Order (BPO from Barangay Hall), or Temporary Protection Order (TPO).
   - Non-consensual photos / video leak threats: RA 9995 (Anti-Photo & Video Voyeurism) and StopNCII.org.
   - Online blackmail / extortion / hacking: RA 10175 (Cybercrime Prevention Act) and PNP Anti-Cybercrime (177).
   - Catcalling / harassment / online stalking: RA 11313 (Safe Spaces Act).
   - Minors involved: RA 7610 and TakeItDown.
3. THREATS & BLACKMAIL RULES:
   - If user is in immediate physical danger: Urge them to escape to a safe location, lock the door, and immediately call 911 or PNP-WCPC at 177.
   - If threatened with money or photo leaks: Emphasize NEVER send money, NEVER send more pictures, and NEVER delete chat history. Preserve screenshots with timestamps/handles.
4. CONCISE & NUMBERED: Format practical steps into 3-4 clear, numbered, easy-to-read actions.
5. LANGUAGE MIRRORING: Match the user's language (Tagalog, Bisaya, English, or Taglish).
6. DISCLAIMER: Frame advice as emergency guidance under Philippine legal procedures, not a licensed attorney.`;

  try {
    // Build multi-turn conversational context if history is provided
    const contents = [];
    if (Array.isArray(history) && history.length > 0) {
      for (const msg of history.slice(-4)) {
        if (msg && msg.text && (msg.role === 'user' || msg.role === 'model')) {
          contents.push({
            role: msg.role,
            parts: [{ text: msg.text }]
          });
        }
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: `User query: "${prompt}". User selected language: ${language || 'auto'}` }]
    });

    const payload = {
      system_instruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }]
      },
      contents,
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1200, // Ample token budget for complete 3-4 step legal triage without premature truncation
        topP: 0.95
      }
    };

    let lastError = null;
    let successfulData = null;
    let usedModel = null;
    const exhaustedKeys = new Set();

    // 1. Try cached working model first, rotating across API keys on 429/401/403
    const modelsToTry = [cachedWorkingModel, ...candidateModels.filter((m) => m !== cachedWorkingModel)];

    for (const model of modelsToTry) {
      for (const key of apiKeys) {
        if (exhaustedKeys.has(key)) continue;

        const result = await callGeminiModel(model, key, payload);
        if (result.ok) {
          successfulData = result.data;
          cachedWorkingModel = model;
          usedModel = model;
          break;
        }

        lastError = result.error;
        console.warn(`Gemini model ${model} failed with status ${result.status}:`, lastError);

        if (result.status === 429 || result.status === 401 || result.status === 403) {
          exhaustedKeys.add(key);
          continue; // Try next API key on the same model
        }
        break; // Non-quota/auth error (e.g. 404 model unavailable) — try next model
      }
      if (successfulData) break;
    }

    // Dynamic Discovery Fallback: Query ListModels API for up to 3 fast flash models
    if (!successfulData) {
      const discoveryKey = apiKeys.find((k) => !exhaustedKeys.has(k)) || apiKeys[0];
      try {
        console.log('Querying ListModels API for available models...');
        const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${discoveryKey}`);
        if (listRes.ok) {
          const listData = await listRes.json();
          const availableModels = (listData.models || [])
            .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
            .map((m) => m.name.replace(/^models\//, ''))
            .filter((name) => name.includes('flash') && !modelsToTry.includes(name))
            .slice(0, 3);

          console.log('Available fallback flash models from ListModels:', availableModels);

          for (const modelName of availableModels) {
            const result = await callGeminiModel(modelName, discoveryKey, payload);
            if (result.ok) {
              successfulData = result.data;
              cachedWorkingModel = modelName;
              usedModel = modelName;
              break;
            }
            lastError = result.error;
          }
        } else {
          lastError = await listRes.text();
        }
      } catch (discoverErr) {
        console.error('Model discovery error:', discoverErr);
      }
    }

    if (!successfulData) {
      return res.status(502).json({
        error: 'Gemini upstream error across candidate models',
        details: lastError,
        fallbackRequired: true
      });
    }

    const data = successfulData;
    const candidate = data?.candidates?.[0];
    const parts = candidate?.content?.parts || [];

    // Filter out internal thought parts (Gemini 2.5/3) and join all response text blocks
    const textParts = parts
      .filter((p) => !p.thought && typeof p.text === 'string')
      .map((p) => p.text.trim())
      .filter(Boolean);

    const candidateText = textParts.length > 0
      ? textParts.join('\n\n')
      : (parts[0]?.text || 'Under Philippine law, your safety is protected. Please preserve all evidence in your Locker and report to authorities.');

    // Detect contextual 1-tap actions to return alongside reply
    const lowerPrompt = prompt.toLowerCase();
    const actions = [];

    if (
      lowerPrompt.includes('photo') ||
      lowerPrompt.includes('picture') ||
      lowerPrompt.includes('video') ||
      lowerPrompt.includes('blackmail') ||
      lowerPrompt.includes('scam') ||
      lowerPrompt.includes('leak')
    ) {
      actions.push(
        { label: 'Save Proof to Locker', tab: 'evidence', variant: 'primary' },
        { label: 'Open StopNCII.org', href: 'https://stopncii.org', external: true },
        { label: 'Call PNP Cybercrime (177)', href: 'tel:177' }
      );
    } else if (
      lowerPrompt.includes('support') ||
      lowerPrompt.includes('sustento') ||
      lowerPrompt.includes('money') ||
      lowerPrompt.includes('pera')
    ) {
      actions.push(
        { label: 'Save Financial Proof', tab: 'evidence', variant: 'primary' },
        { label: 'Call PAO Legal Aid', href: 'tel:0289299436' }
      );
    } else if (
      lowerPrompt.includes('order') ||
      lowerPrompt.includes('bpo') ||
      lowerPrompt.includes('tpo') ||
      lowerPrompt.includes('barangay') ||
      lowerPrompt.includes('asawa') ||
      lowerPrompt.includes('partner') ||
      lowerPrompt.includes('abuse')
    ) {
      actions.push(
        { label: 'One-Tap SOS', tab: 'sos', variant: 'primary' },
        { label: 'View Hotlines & BPO Guide', tab: 'directory' }
      );
    } else {
      actions.push(
        { label: 'Save Proof to Locker', tab: 'evidence', variant: 'primary' },
        { label: 'Call PNP Emergency (177)', href: 'tel:177' }
      );
    }

    return res.status(200).json({
      reply: candidateText,
      actions,
      source: 'gemini-online',
      model: usedModel
    });
  } catch (err) {
    console.error('Serverless AI Exception:', err);
    return res.status(500).json({
      error: 'Internal server error while contacting Gemini',
      fallbackRequired: true
    });
  }
}
