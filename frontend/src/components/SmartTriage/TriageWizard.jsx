import React, { useState } from 'react';
import { Compass, Bot, Shield, ArrowRight, MessageSquare, Send, ArrowLeft } from 'lucide-react';
import { PiiSanitizer } from '../../domain/pii/client-sanitizer';

export default function TriageWizard({ language, onBack }) {
  const [activeTab, setActiveTab] = useState('triage');
  const [selectedIssue, setSelectedIssue] = useState(null);

  // Chat state
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello. You can safely ask questions in Tagalog, English, or Bisaya. Any personal names or phone numbers are kept private and never saved online. What happened, and how can we help?'
    }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const triageOptions = [
    {
      id: 'sextortion',
      title: 'Threats to Post Private Photos or Blackmail',
      law: 'Anti-Voyeurism (RA 9995) & Cybercrime Law',
      steps: [
        'DO NOT send money or more photos. Paying usually makes demands worse.',
        'DO NOT delete the conversation. Take full-screen screenshots showing the sender’s account name, date, and time.',
        'Block the account ONLY after you have saved all screenshot proof in your locker.',
        'Visit StopNCII.org or TakeItDown to stop photos from spreading on social media.',
        'Report to the PNP Anti-Cybercrime Group (177) or NBI Cybercrime Division.'
      ]
    },
    {
      id: 'online-harassment',
      title: 'Online Harassment, Stalking, or Unwanted Messages',
      law: 'Safe Spaces Act (Bawal Bastos Law)',
      steps: [
        'Save screenshots of the profiles, links, and messages.',
        'Report the account directly to Facebook, Instagram, or TikTok.',
        'If the person is from school or work, inform your school or company committee.',
        'Under Philippine law, online sexual harassment carries penalties including imprisonment.'
      ]
    },
    {
      id: 'domestic-vawc',
      title: 'Physical Harm or Threats from a Partner or Ex',
      law: 'Anti-VAWC Law (RA 9262)',
      steps: [
        'Your physical safety is the priority: Go to a safe friend, family, or barangay hall.',
        'Ask for a free 24-hour Barangay Protection Order (BPO) at the nearest Barangay VAW Desk.',
        'If you were hurt physically, get a free medical checkup at a government hospital.',
        'You can get free legal help through the Public Attorney’s Office (PAO).'
      ]
    }
  ];

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const sanitizedPrompt = PiiSanitizer.sanitize(chatInput);
    const userMsg = { sender: 'user', text: chatInput };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsAiLoading(true);

    try {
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
      setTimeout(() => {
        let fallbackReply = `Under Philippine law, your safety is protected:
1. Save all evidence (screenshots, dates, handles) in your Private Locker.
2. Under RA 9262 and the Safe Spaces Act (RA 11313), threats and harassment are punishable by law.
3. If in immediate danger, call PNP-WCPC at 177 or 911. You can also get a free 24-hour protection order at your local barangay hall.`;

        if (sanitizedPrompt.toLowerCase().includes('photo') || sanitizedPrompt.toLowerCase().includes('blackmail') || sanitizedPrompt.toLowerCase().includes('picture')) {
          fallbackReply = `WHAT TO DO FOR PHOTO BLACKMAIL (RA 9995 & RA 10175):
• Do not pay and do not send more photos.
• Save screenshots of all messages and GCash/Maya numbers.
• Visit StopNCII.org to prevent private photos from being uploaded online.
• Report to the PNP Anti-Cybercrime Group (177) or NBI Cybercrime.`;
        }

        setMessages((prev) => [...prev, { sender: 'ai', text: fallbackReply }]);
      }, 500);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: 'clamp(14px, 3.5vw, 20px)' }}>
      {/* Back Navigation Button */}
      {onBack && (
        <button
          onClick={onBack}
          className="btn btn-secondary"
          style={{ marginBottom: 16, padding: '6px 14px', fontSize: '13px' }}
        >
          <ArrowLeft size={15} />
          <span>Back to Dashboard</span>
        </button>
      )}

      {/* Navigation tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <button
          className={`btn ${activeTab === 'triage' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('triage')}
          style={{ flex: 1, minHeight: '38px', fontSize: '13px', padding: '8px 12px' }}
        >
          <Compass size={16} />
          <span>Step-by-Step Guide</span>
        </button>
        <button
          className={`btn ${activeTab === 'chat' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('chat')}
          style={{ flex: 1, minHeight: '38px', fontSize: '13px', padding: '8px 12px' }}
        >
          <Bot size={16} />
          <span>Ask Questions</span>
        </button>
      </div>

      {activeTab === 'triage' && (
        <div>
          <h2 style={{ fontSize: 'clamp(18px, 4.5vw, 21px)', fontWeight: 700, marginBottom: 6 }}>
            What best describes your situation?
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 16 }}>
            Choose an option to see what you can do under Philippine law.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
            {triageOptions.map((opt) => (
              <div
                key={opt.id}
                className="clean-card"
                onClick={() => setSelectedIssue(opt)}
                style={{
                  borderColor: selectedIssue?.id === opt.id ? 'var(--google-blue)' : 'var(--border-divider)',
                  background: selectedIssue?.id === opt.id ? 'var(--google-blue-surface)' : 'var(--bg-primary)',
                  cursor: 'pointer',
                  padding: '16px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span style={{ fontSize: '15px', fontWeight: 600 }}>{opt.title}</span>
                  <span className="brand-badge" style={{ background: 'transparent', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>{opt.law}</span>
                </div>
              </div>
            ))}
          </div>

          {selectedIssue && (
            <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 'clamp(16px, 4vw, 20px)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Shield size={20} color="var(--google-blue)" />
                <h3 style={{ fontSize: '16.5px', fontWeight: 700, margin: 0 }}>What To Do: {selectedIssue.title}</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {selectedIssue.steps.map((step, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, flexShrink: 0, marginTop: 2 }}>
                      {idx + 1}
                    </div>
                    <span style={{ fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: 1.4 }}>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'chat' && (
        <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', height: 'clamp(380px, 60vh, 520px)', boxShadow: 'var(--shadow-sm)' }}>
          {/* Chat Messages */}
          <div style={{ flex: 1, padding: '14px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  background: m.sender === 'user' ? 'var(--google-blue)' : 'var(--bg-surface-variant)',
                  color: m.sender === 'user' ? '#ffffff' : 'var(--text-primary)',
                  padding: '10px 14px',
                  borderRadius: '16px',
                  fontSize: '13.5px',
                  lineHeight: 1.5,
                  whiteSpace: 'pre-wrap'
                }}
              >
                {m.text}
              </div>
            ))}
            {isAiLoading && (
              <div style={{ alignSelf: 'flex-start', background: 'var(--bg-surface-variant)', padding: '10px 14px', borderRadius: '16px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                Checking Philippine legal rights and options...
              </div>
            )}
          </div>

          {/* Input box */}
          <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border-divider)', display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="text"
              className="google-search-input"
              style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-pill)', padding: '8px 14px', background: 'var(--bg-surface)', fontSize: '13.5px' }}
              placeholder="Ask a question in English, Tagalog, or Bisaya..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <button className="btn btn-primary" onClick={handleSendMessage} style={{ borderRadius: '50%', width: 40, height: 40, padding: 0, flexShrink: 0 }} aria-label="Send message">
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
