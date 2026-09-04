import React, { useState } from 'react';
import { Compass, Bot, Shield, AlertCircle, ArrowRight, CheckCircle2, MessageSquare, Send } from 'lucide-react';
import { PiiSanitizer } from '../../domain/pii/client-sanitizer';

export default function TriageWizard({ language }) {
  const [activeTab, setActiveTab] = useState('triage');
  const [selectedIssue, setSelectedIssue] = useState(null);

  // AI Chat state
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello. I am your private first-aid legal companion. You can explain your situation in Tagalog, English, or Bisaya. All personal information is automatically anonymized on your device before processing. How can I help you safely today?'
    }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const triageOptions = [
    {
      id: 'sextortion',
      title: 'Sextortion / Threat to Post Private Photos',
      law: 'RA 9995 (Anti-Voyeurism) & RA 10175 (Cybercrime)',
      steps: [
        'DO NOT send money or additional photos. Giving in usually increases demands.',
        'DO NOT delete the conversation. Take full-screen screenshots showing the sender’s account handle, date, and time.',
        'Create a hash on StopNCII.org or TakeItDown to prevent the media from spreading across Meta/TikTok/OnlyFans.',
        'Block the account ONLY after capturing all evidence.',
        'Report immediately to the PNP Anti-Cybercrime Group (PNP-ACG) or NBI Cybercrime Division.'
      ]
    },
    {
      id: 'online-harassment',
      title: 'Online Sexual Harassment / Cyber Stalking',
      law: 'RA 11313 (Safe Spaces Act / Bawal Bastos)',
      steps: [
        'Document unedited URLs, post links, and exact profile handles.',
        'File an Online Gender-Based Sexual Harassment (OGBSH) incident report with the platform.',
        'If the perpetrator is a schoolmate or coworker, notify your institution’s Committee on Decorum and Investigation (CODI).',
        'You have the legal right to file a criminal complaint punishable by up to 6 years imprisonment.'
      ]
    },
    {
      id: 'domestic-vawc',
      title: 'Physical Harm / Threats from Partner or Ex',
      law: 'RA 9262 (Anti-VAWC Act)',
      steps: [
        'Prioritize physical safety: Go to a safe house, trusted relative, or barangay hall.',
        'Request an emergency Barangay Protection Order (BPO) within 24 hours at the nearest Barangay VAW Desk.',
        'Obtain a Medico-Legal certificate at a government hospital if physical harm occurred.',
        'Apply for a Temporary Protection Order (TPO) with the Family Court (free through PAO).'
      ]
    }
  ];

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    // 1. Sanitize user input on client side (RA 10173 compliance)
    const sanitizedPrompt = PiiSanitizer.sanitize(chatInput);

    const userMsg = { sender: 'user', text: chatInput };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsAiLoading(true);

    try {
      // 2. Attempt to query local backend AI / Ollama
      const response = await fetch('http://localhost:3001/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: sanitizedPrompt, language })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages((prev) => [...prev, { sender: 'ai', text: data.reply }]);
      } else {
        throw new Error('Local AI offline');
      }
    } catch (e) {
      // 3. Deterministic Trauma-Informed Fallback Engine
      setTimeout(() => {
        let fallbackReply = `Under Philippine law, your safety is protected. Here is immediate guidance:
1. Preserve all evidence (screenshots, dates, handles) in your Encrypted Locker.
2. Under RA 9262 and the Safe Spaces Act (RA 11313), threats and harassment are punishable criminal offenses.
3. If in immediate danger, call PNP-WCPC at 177 or 911. You may also secure a 24-hour Barangay Protection Order (BPO) at your local Barangay hall free of charge.`;

        if (sanitizedPrompt.toLowerCase().includes('photo') || sanitizedPrompt.toLowerCase().includes('blackmail') || sanitizedPrompt.toLowerCase().includes('picture')) {
          fallbackReply = `SEXTORTION PROTOCOL (RA 9995 & RA 10175):
• Do not pay or send more photos. Extortionists rarely delete media upon payment.
• Preserve timestamps and GCash/Maya handles.
• Visit StopNCII.org to generate a cryptographic hash to block sharing on social platforms.
• File a formal complaint with the PNP Anti-Cybercrime Group (177) or NBI Cybercrime.`;
        }

        setMessages((prev) => [...prev, { sender: 'ai', text: fallbackReply }]);
      }, 600);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '780px', margin: '20px auto', padding: '20px' }}>
      {/* Navigation tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <button
          className={`btn ${activeTab === 'triage' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('triage')}
        >
          <Compass size={16} />
          <span>Guided Legal Triage</span>
        </button>
        <button
          className={`btn ${activeTab === 'chat' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('chat')}
        >
          <Bot size={16} />
          <span>Ollama AI Legal Companion</span>
        </button>
      </div>

      {activeTab === 'triage' && (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: 6 }}>
            What best describes your current situation?
          </h2>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: 16 }}>
            Select an incident type for instant step-by-step guidance based on Philippine statutory procedures.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
            {triageOptions.map((opt) => (
              <div
                key={opt.id}
                className="clean-card"
                onClick={() => setSelectedIssue(opt)}
                style={{
                  borderColor: selectedIssue?.id === opt.id ? 'var(--google-blue)' : 'var(--border-divider)',
                  background: selectedIssue?.id === opt.id ? 'var(--google-blue-surface)' : 'var(--bg-primary)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '16px', fontWeight: 600 }}>{opt.title}</span>
                  <span className="brand-badge">{opt.law}</span>
                </div>
              </div>
            ))}
          </div>

          {selectedIssue && (
            <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '20px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Shield size={20} color="var(--google-blue)" />
                <h3 style={{ fontSize: '17px', fontWeight: 700 }}>Immediate Action Steps: {selectedIssue.title}</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {selectedIssue.steps.map((step, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, flexShrink: 0, marginTop: 2 }}>
                      {idx + 1}
                    </div>
                    <span style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.4 }}>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'chat' && (
        <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', height: '520px', boxShadow: 'var(--shadow-sm)' }}>
          {/* Chat Messages */}
          <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  background: m.sender === 'user' ? 'var(--google-blue)' : 'var(--bg-surface-variant)',
                  color: m.sender === 'user' ? '#ffffff' : 'var(--text-primary)',
                  padding: '12px 16px',
                  borderRadius: '16px',
                  fontSize: '14px',
                  lineHeight: 1.5,
                  whiteSpace: 'pre-wrap'
                }}
              >
                {m.text}
              </div>
            ))}
            {isAiLoading && (
              <div style={{ alignSelf: 'flex-start', background: 'var(--bg-surface-variant)', padding: '10px 16px', borderRadius: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                Ollama Llama 3.2 is analyzing Philippine legal remedies...
              </div>
            )}
          </div>

          {/* Input box */}
          <div style={{ padding: '12px', borderTop: '1px solid var(--border-divider)', display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="google-search-input"
              style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-pill)', padding: '10px 18px', background: 'var(--bg-surface)' }}
              placeholder="Type in English, Tagalog, or Bisaya..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <button className="btn btn-primary" onClick={handleSendMessage} style={{ borderRadius: '50%', width: 44, height: 44, padding: 0 }}>
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
