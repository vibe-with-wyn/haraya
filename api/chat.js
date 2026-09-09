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
  const { prompt, language } = body || {};

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY not configured on server',
      fallbackRequired: true
    });
  }

  const SYSTEM_INSTRUCTION = `You are Haraya's automated Emergency Legal Navigator & Incident Triager for women and victims of domestic abuse, online sexual exploitation, blackmail, and harassment in the Philippines.

YOUR CORE BEHAVIOR & RULES:
1. TRAUMA-INFORMED & CALM: Begin with immediate reassurance and emotional safety. Validate the user ("You are not at fault. This is illegal under Philippine law.").
2. STRICT PHILIPPINE LEGAL GROUNDING: You must cite only real Philippine laws and protections:
   - RA 9262: Anti-Violence Against Women and Their Children (Physical, Psychological, and Economic Abuse / Sustento).
   - RA 9995: Anti-Photo & Video Voyeurism Act (Non-consensual taking, possessing, or distributing intimate photos/videos).
   - RA 10175: Cybercrime Prevention Act (Cyber-blackmail, extortion, threats, computer identity theft).
   - RA 11313: Safe Spaces Act / Bawal Bastos Law (Online sexual harassment, cyberstalking, unwanted sexual remarks).
   - RA 7610: Special Protection of Children Against Abuse (if minors are involved).
3. SEXTORTION / PHOTO THREAT RULE: ALWAYS tell the victim NEVER to send money, NEVER to send more pictures, and NEVER to delete the chat history. Instruct them to take full screenshots with dates/handles, and use StopNCII.org (or TakeItDown for minors).
4. PHYSICAL DANGER RULE: If the user indicates immediate physical peril ("he is outside", "sinasaktan ako ngayon", "may patalim"), tell them to prioritize physical escape and immediately call 911 or PNP-WCPC at 177.
5. CONCISE & ACTIONABLE: Keep answers to 3-4 numbered steps. Avoid long walls of text.
6. LANGUAGE MIRRORING: If the user speaks in Tagalog, respond in Tagalog. If in Bisaya, respond in Bisaya. If in Taglish, respond in warm, natural Taglish. If in English, respond in English.
7. NOT A LAWYER DISCLAIMER: Always present advice as an automated emergency guide based on official Philippine laws and PNP/Barangay protocols, not a licensed attorney.`;

  try {
    const payload = {
      system_instruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: `User query: "${prompt}". User selected language: ${language || 'auto'}` }]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 600,
        topP: 0.95
      }
    };

    // Candidate model list (Active models verified from Google ListModels)
    const candidateModels = [
      'gemini-flash-latest',
      'gemini-3.6-flash',
      'gemini-3.5-flash',
      'gemini-3.7-flash',
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-flash-lite-latest'
    ];

    let lastError = null;
    let successfulData = null;

    for (const model of candidateModels) {
      try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const response = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          successfulData = await response.json();
          break;
        } else {
          lastError = await response.text();
          console.warn(`Gemini model ${model} failed with status ${response.status}:`, lastError);
        }
      } catch (e) {
        lastError = e.message;
      }
    }

    // Dynamic Discovery Fallback: Query ListModels API for the exact active models on this project
    if (!successfulData) {
      try {
        console.log('Querying ListModels API for available models...');
        const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        if (listRes.ok) {
          const listData = await listRes.json();
          const availableModels = (listData.models || [])
            .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
            .map((m) => m.name.replace(/^models\//, ''));

          console.log('Available models from ListModels:', availableModels);

          for (const modelName of availableModels) {
            const dynUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
            const dynRes = await fetch(dynUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });

            if (dynRes.ok) {
              successfulData = await dynRes.json();
              break;
            } else {
              lastError = await dynRes.text();
            }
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
    const candidateText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Under Philippine law, your safety is protected. Please preserve all evidence in your Locker and report to authorities.';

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
      source: 'gemini-online'
    });
  } catch (err) {
    console.error('Serverless AI Exception:', err);
    return res.status(500).json({
      error: 'Internal server error while contacting Gemini',
      fallbackRequired: true
    });
  }
}
