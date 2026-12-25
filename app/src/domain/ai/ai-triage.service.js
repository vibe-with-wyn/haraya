import { PiiSanitizer } from '../pii/client-sanitizer';

// Curated Offline Philippine Legal Fallback Engine
const OFFLINE_LEGAL_TEMPLATES = [
  {
    keywords: ['suicide', 'kill myself', 'end my life', 'self-harm', 'self harm', 'magpakamatay', 'ayoko na'],
    lawBadge: 'Crisis Support (24/7)',
    reply: `You are not alone, and free confidential support is available right now:

1. Call the National Center for Mental Health (NCMH) Crisis Hotline at 1553 (24/7, toll-free) or 0917-899-8727.
2. If you are in immediate physical danger, call 911 or go to the nearest hospital emergency room.
3. Reach out to a trusted friend, family member, or DSWD Helpline 1343 so someone can stay with you.`,
    actions: [
      { label: 'Call NCMH Crisis Hotline (1553)', href: 'tel:1553', variant: 'primary' },
      { label: 'Call 911 Emergency', href: 'tel:911' },
      { label: 'Call DSWD Helpline (1343)', href: 'tel:1343' }
    ]
  },
  {
    keywords: ['kill', 'knife', 'weapon', 'gun', 'rape', 'assault', 'attack', 'hurt', 'hit', 'beat', 'danger', 'emergency', 'outside', 'papatay', 'kutsilyo', 'baril', 'gahasa', 'tulong'],
    lawBadge: 'Immediate Safety (911 / RA 9262)',
    reply: `Your immediate physical safety comes first. Take these steps right now:

1. Escape to a safe room, lock the door, or go to a trusted neighbor or public place.
2. Call 911 or PNP Women and Children Protection Center (177) immediately.
3. If you were physically or sexually assaulted, go to the nearest public hospital for a Medico-Legal exam and keep clothing/messages as evidence.
4. You can request a free 24-Hour Barangay Protection Order (BPO) at your Barangay Hall or call DSWD 1343.`,
    actions: [
      { label: 'Call 911 Emergency', href: 'tel:911', variant: 'primary' },
      { label: 'One-Tap Emergency SOS', tab: 'sos' },
      { label: 'Call PNP Women Desk (177)', href: 'tel:177' }
    ]
  },
  {
    keywords: ['photo', 'picture', 'larawan', 'nude', 'hubad', 'video', 'blackmail', 'leak', 'sextortion', 'scam'],
    lawBadge: 'RA 9995 & RA 10175',
    reply: `Huwag magbayad at huwag magpadala ng dagdag na litrato o video. Nasa ilalim ka ng proteksyon ng batas:

1. Huwag i-delete ang usapan: Kunin ang buong screenshot kasama ang username, profile link, numero, at oras ng banta.
2. Itago ang ebidensya: I-save agad sa iyong Private Evidence Locker bago i-block ang nananakot.
3. Pumunta sa StopNCII.org (o TakeItDown para sa menor de edad): Gumagawa ito ng digital hash upang hindi ma-upload o kumalat ang litrato sa social media.
4. I-report sa PNP Anti-Cybercrime Group (WCPC/ACG: 177) o NBI Cybercrime Division para sa pagsasampa ng kaso.`,
    actions: [
      { label: 'Save Proof to Locker', tab: 'evidence', variant: 'primary' },
      { label: 'Open StopNCII.org', href: 'https://stopncii.org', external: true },
      { label: 'Call PNP Cybercrime (177)', href: 'tel:177' }
    ]
  },
  {
    keywords: ['deepfake', 'ai', 'edited', 'in-edit', 'fake nude', 'peke'],
    lawBadge: 'RA 9995 & RA 10175',
    reply: `Kahit gawa o in-edit ng AI ang maseselang litrato o mukha mo, krimen pa rin ito sa batas ng Pilipinas:

1. I-screen record o i-screenshot ang post, account link, group chat, at mga mensahe ng pananakot.
2. I-save sa Evidence Locker para maitala ang tamang security hash at petsa.
3. Mag-file ng takedown request sa platform at mag-report sa PNP Cybercrime (177). Ang pagpapakalat ng pekeng explicit media nang walang pahintulot ay may kulong at multa.`,
    actions: [
      { label: 'Save Proof to Locker', tab: 'evidence', variant: 'primary' },
      { label: 'Call PNP Cybercrime (177)', href: 'tel:177' }
    ]
  },
  {
    keywords: ['doxx', 'doxxing', 'post address', 'pinost', 'contact number', 'harass', 'bastos', 'chat', 'pm'],
    lawBadge: 'RA 10175 & RA 11313',
    reply: `Ang pag-post ng iyong personal na impormasyon o pambabastos online ay labag sa Safe Spaces Act (RA 11313) at Cybercrime Law:

1. Kumuha ng buong screenshot bago i-report o i-delete ang post. Siguraduhing kita ang timestamp at URL.
2. Itago sa Private Locker bilang opisyal na rekord.
3. I-lockdown ang iyong privacy settings at magpalit ng passwords.
4. Maaari kang mag-file ng reklamo sa Barangay VAW Desk o PNP Women's Desk para sa legal protection order.`,
    actions: [
      { label: 'Save Proof to Locker', tab: 'evidence', variant: 'primary' },
      { label: 'Call 911 Emergency', href: 'tel:911' }
    ]
  },
  {
    keywords: ['support', 'sustento', 'money', 'pera', 'anak', 'child', 'alimony', 'baon'],
    lawBadge: 'RA 9262 Sec. 5(e)',
    reply: `Ang hindi pagbibigay ng sustento sa asawa o anak ay isang pormang Economic Abuse sa ilalim ng Section 5 ng RA 9262:

1. Itago ang lahat ng resibo ng gastusin sa anak (gatas, gamot, tuition, pagkain) at mga screenshot ng paghingi ng sustento.
2. Mag-file ng Barangay Protection Order (BPO) o Temporary Protection Order (TPO) sa Family Court upang i-utos ng batas ang kagyat na sustento.
3. Libre ang tulong legal sa Public Attorney's Office (PAO) para sa mga biktima ng VAWC.`,
    actions: [
      { label: 'Save Financial Proof', tab: 'evidence', variant: 'primary' },
      { label: 'Call PAO Legal Aid', href: 'tel:0289299436' }
    ]
  },
  {
    keywords: ['bpo', 'tpo', 'protection order', 'order', 'barangay hall', 'kapitan', 'vaw desk', 'layo'],
    lawBadge: 'RA 9262 Protection Orders',
    reply: `Maaari kang makakuha ng agarang proteksyon laban sa nananakit sa pamamagitan ng Barangay Protection Order (BPO):

1. Pumunta sa pinakamalapit na Barangay Hall sa inyong lugar at hanapin ang VAW Desk Officer o Barangay Captain.
2. Sabihin ang mga naganap na pananakit o banta. 100% libre ang aplikasyon at walang bayad.
3. Obligado ang Barangay na mag-isyu ng BPO sa loob ng 24 oras na may bisa ng 15 araw.
4. Ipagbabawal sa kanya ang paglapit sa iyo, sa iyong bahay, o sa iyong trabaho.`,
    actions: [
      { label: 'View Hotlines & BPO Guide', tab: 'directory', variant: 'primary' },
      { label: 'One-Tap Emergency SOS', tab: 'sos' }
    ]
  },
  {
    keywords: ['asawa', 'partner', 'bf', 'boyfriend', 'sinaktan', 'sinasaktan', 'suntok', 'sampal', 'sigaw', 'bahay', 'banta', 'pulis'],
    lawBadge: 'RA 9262 Anti-VAWC',
    reply: `Kung ikaw ay sinasaktan sa loob ng inyong tahanan o relasyon, hindi mo kasalanan ito at may batas na magpoprotekta sa iyo:

1. Unahin ang iyong kaligtasan: Kung may agarang panganib, pumunta sa ligtas na kwarto o kapitbahay at tumawag sa 911 o 177.
2. Ihanda ang iyong Escape & Go-Bag (mga ID, birth certificate, pera, susi).
3. Magpatingin sa pinakamalapit na pampublikong ospital para sa Medico-Legal certificate bilang patunay ng pasa o sugat.
4. Kumuha ng 24-Hour BPO sa Barangay o humingi ng tulong sa DSWD (Hotline 1343).`,
    actions: [
      { label: 'One-Tap Emergency SOS', tab: 'sos', variant: 'primary' },
      { label: 'View Escape Checklist', tab: 'safetyPlan' },
      { label: 'Call PNP Women Desk (177)', href: 'tel:177' }
    ]
  }
];

export class AiTriageService {
  /**
   * Main query handler with client-side sanitization and hybrid offline fallback
   */
  static async askLegalAssistant(rawInput, language = 'auto', history = []) {
    if (!rawInput || !rawInput.trim()) {
      throw new Error('Input is empty');
    }

    // 1. Client-Side Privacy Sanitization: Strip names, numbers, handles
    const sanitizedPrompt = PiiSanitizer.sanitize(rawInput);

    // 2. If browser is offline, instantly use the local engine
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return this.matchOfflineLegalTemplate(sanitizedPrompt, language);
    }

    // 3. Try Serverless Gemini endpoint (/api/chat) with generous timeout
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000);

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: sanitizedPrompt, language, history }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (data && data.reply) {
          return {
            reply: data.reply,
            actions: data.actions || [],
            source: 'gemini-online',
            isOffline: false
          };
        }
      }
    } catch (err) {
      // Continue to direct key or instant offline fallback
    }

    // 4. Optional Direct Client Gemini Fallback (if VITE_GEMINI_API_KEY is configured)
    const clientApiKey = import.meta.env?.VITE_GEMINI_API_KEY;
    if (clientApiKey) {
      try {
        const directReply = await this.queryDirectGemini(sanitizedPrompt, clientApiKey, language);
        if (directReply) return directReply;
      } catch (err) {
        console.warn('Direct Gemini call failed:', err);
      }
    }

    // 5. Fallback to local rule engine if network endpoints fail or return fallbackRequired
    return this.matchOfflineLegalTemplate(sanitizedPrompt, language);
  }

  /**
   * Direct client-side Gemini fallback with sanitized prompt and candidate models loop
   */
  static async queryDirectGemini(prompt, apiKey, language) {
    const payload = {
      system_instruction: {
        parts: [{
          text: `You are Haraya's automated Emergency Legal Navigator for anyone facing abuse, blackmail, harassment, or crisis in the Philippines. Cite real Philippine laws (RA 9262, RA 9995, RA 10175, RA 11313). Never tell victims to pay sextortionists or delete chats. Be trauma-informed and provide 3-4 actionable steps.`
        }]
      },
      contents: [{
        role: 'user',
        parts: [{ text: `User query: "${prompt}". Language: ${language || 'auto'}` }]
      }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1200
      }
    };

    const candidateModels = [
      'gemini-flash-latest',
      'gemini-3.6-flash',
      'gemini-3.5-flash',
      'gemini-3.7-flash',
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-flash-lite-latest'
    ];

    for (const model of candidateModels) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          const data = await res.json();
          const parts = data?.candidates?.[0]?.content?.parts || [];
          const textParts = parts
            .filter((p) => !p.thought && typeof p.text === 'string')
            .map((p) => p.text.trim())
            .filter(Boolean);
          const text = textParts.length > 0 ? textParts.join('\n\n') : parts[0]?.text;
          if (text) {
            return {
              reply: text,
              actions: [
                { label: 'Save Proof to Locker', tab: 'evidence', variant: 'primary' },
                { label: 'Call PNP Hotline (177)', href: 'tel:177' }
              ],
              source: 'gemini-direct',
              isOffline: false
            };
          }
        }
      } catch (e) {
        // Try next model
      }
    }

    // Dynamic discovery fallback
    try {
      const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
      if (listRes.ok) {
        const listData = await listRes.json();
        const availableModels = (listData.models || [])
          .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
          .map((m) => m.name.replace(/^models\//, ''));

        for (const modelName of availableModels) {
          const dynUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
          const dynRes = await fetch(dynUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (dynRes.ok) {
            const data = await dynRes.json();
            const parts = data?.candidates?.[0]?.content?.parts || [];
            const textParts = parts
              .filter((p) => !p.thought && typeof p.text === 'string')
              .map((p) => p.text.trim())
              .filter(Boolean);
            const text = textParts.length > 0 ? textParts.join('\n\n') : parts[0]?.text;
            if (text) {
              return {
                reply: text,
                actions: [
                  { label: 'Save Proof to Locker', tab: 'evidence', variant: 'primary' },
                  { label: 'Call PNP Hotline (177)', href: 'tel:177' }
                ],
                source: 'gemini-direct',
                isOffline: false
              };
            }
          }
        }
      }
    } catch (e) {
      // Offline fallback will catch this
    }

    return null;
  }

  /**
   * High-fidelity local offline matcher
   */
  static matchOfflineLegalTemplate(prompt, language = 'auto') {
    const lower = prompt.toLowerCase();

    for (const item of OFFLINE_LEGAL_TEMPLATES) {
      const isMatch = item.keywords.some((kw) => lower.includes(kw));
      if (isMatch) {
        return {
          reply: item.reply,
          actions: item.actions,
          source: 'local-offline-rules',
          isOffline: true,
          lawBadge: item.lawBadge
        };
      }
    }

    const isEnglish = language === 'en' || /\b(help|threat|danger|abuse|police|stalk|harass|what should i do)\b/i.test(prompt);
    const defaultReply = isEnglish
      ? `You are protected under Philippine law (RA 9262, RA 9995, RA 10175, and RA 11313):

1. Save all evidence (screenshots, dates, phone numbers, and messages) in your Private Evidence Locker.
2. Do NOT pay or negotiate if someone is blackmailing or extorting you.
3. For immediate danger, call 911 or the PNP Women's Desk at 177. You can also request a free 24-Hour Barangay Protection Order (BPO) at your Barangay Hall.`
      : `Nasa ilalim ka ng proteksyon ng batas ng Pilipinas (RA 9262, RA 9995, RA 10175, at RA 11313):

1. Itago ang lahat ng ebidensya (mga screenshot, petsa, numero, at mensahe) sa iyong Private Evidence Locker.
2. Huwag magbayad o makipagnegosasyon kung may banta ng extortion o blackmail.
3. Para sa agarang panganib, tumawag sa PNP Women's Desk sa 177 o 911. Maaari ka ring humingi ng libreng 24-Oras na Barangay Protection Order (BPO) sa inyong barangay hall.`;

    // Default safe response if query doesn't match specific keyword
    return {
      reply: defaultReply,
      actions: [
        { label: 'Save Proof to Locker', tab: 'evidence', variant: 'primary' },
        { label: 'Call 911 Emergency', href: 'tel:911' },
        { label: 'Call PNP Hotline (177)', href: 'tel:177' }
      ],
      source: 'local-offline-rules',
      isOffline: true,
      lawBadge: 'Philippine Safety Law'
    };
  }
}
