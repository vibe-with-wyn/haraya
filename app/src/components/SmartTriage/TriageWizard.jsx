import React, { useState, useEffect } from 'react';
import {
  Compass,
  Bot,
  Shield,
  Send,
  ArrowLeft,
  Lock,
  PhoneCall,
  ExternalLink,
  ShieldAlert,
  FileText,
  AlertTriangle,
  FolderHeart,
  Scale,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { PiiSanitizer } from '../../domain/pii/client-sanitizer';
import { AiTriageService } from '../../domain/ai/ai-triage.service';
import { useTranslation } from '../../domain/i18n/language-context';

function renderFormattedText(text) {
  if (!text) return null;
  const parts = String(text).split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return part.replace(/\*\*/g, '');
  });
}

export default function TriageWizard({ language, onBack, onNavigate }) {
  const { t, language: currentLanguage } = useTranslation();
  const [activeTab, setActiveTab] = useState('triage');
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Chat state with sessionStorage persistence
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState(() => {
    // Try to load from sessionStorage on mount
    try {
      const saved = sessionStorage.getItem('haraya_triage_chat');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Check if it's valid and not empty
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load chat history:', e);
    }
    // Default initial message
    return [
      {
        sender: 'ai',
        text: t('tools.triage.chatWelcome', 'Hello. You can safely ask questions in Tagalog, English, or Bisaya. Any personal names or phone numbers are kept private and never saved online. What happened, and how can we help?')
      }
    ];
  });
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Track previous language to detect actual changes
  const [prevLanguage, setPrevLanguage] = useState(currentLanguage);

  // Save messages to sessionStorage whenever they change
  useEffect(() => {
    try {
      sessionStorage.setItem('haraya_triage_chat', JSON.stringify(messages));
    } catch (e) {
      console.error('Failed to save chat history:', e);
    }
  }, [messages]);

  // Reset initial welcome message ONLY when language actually changes
  useEffect(() => {
    if (prevLanguage !== currentLanguage) {
      setPrevLanguage(currentLanguage);
      setMessages([
        {
          sender: 'ai',
          text: t('tools.triage.chatWelcome', 'Hello. You can safely ask questions in Tagalog, English, or Bisaya. Any personal names or phone numbers are kept private and never saved online. What happened, and how can we help?')
        }
      ]);
    }
  }, [currentLanguage, prevLanguage, t]);

  // Quick prompt chips - rebuild when language changes
  const quickPromptChips = [
    { label: t('tools.triage.quickChips.sextortion', '🛡️ Sextortion / Leaked Photos'), query: t('tools.triage.quickQueries.sextortion', 'Someone is threatening to post my private photos unless I pay or send more. What should I do?') },
    { label: t('tools.triage.quickChips.bpo', '⚠️ BPO Protection Order'), query: t('tools.triage.quickQueries.bpo', 'Paano kumuha ng Barangay Protection Order (BPO) para pigilan ang pananakot?') },
    { label: t('tools.triage.quickChips.childSupport', '⚖️ Child Support / Sustento'), query: t('tools.triage.quickQueries.childSupport', 'Hindi nagbibigay ng sustento ang tatay ng anak ko. Ano ang legal kong karapatan?') },
    { label: t('tools.triage.quickChips.doxxing', '📱 Online Harassment / Doxxing'), query: t('tools.triage.quickQueries.doxxing', 'Someone posted my phone number and home address online without my consent.') }
  ];

  const triageOptions = [
    {
      id: 'sextortion',
      title: t('tools.triage.issues.sextortion.title', 'Threats to Post Private Photos or Blackmail (Sextortion)'),
      law: t('tools.triage.issues.sextortion.law', 'Anti-Photo & Video Voyeurism (RA 9995) & Cybercrime Law'),
      lawBadge: t('tools.triage.issues.sextortion.lawBadge', 'RA 9995 / RA 10175'),
      summary: t('tools.triage.issues.sextortion.summary', 'Immediate protection against image-based extortion, demands for money, or leaks.'),
      steps: [
        t('tools.triage.issues.sextortion.step1', 'DO NOT send money or more photos. Paying usually leads to higher demands and does not guarantee deletion.'),
        t('tools.triage.issues.sextortion.step2', 'DO NOT delete the chat or conversation. Take full-screen screenshots showing the sender\'s profile name, username, dates, and times.'),
        t('tools.triage.issues.sextortion.step3', 'Save all screenshot proof directly to your Private Evidence Locker before blocking the abuser.'),
        t('tools.triage.issues.sextortion.step4', 'Visit StopNCII.org (or TakeItDown for minors) to generate digital hashes that prevent your photos from being uploaded across major platforms.'),
        t('tools.triage.issues.sextortion.step5', 'Report to the PNP Anti-Cybercrime Group (WCPC / ACG: 177) or NBI Cybercrime Division for criminal prosecution.')
      ],
      actions: [
        { label: t('tools.triage.actions.saveToLocker', 'Save Proof to Locker'), tab: 'evidence', icon: Lock, variant: 'primary' },
        { label: t('tools.triage.actions.callCybercrime', 'Call PNP Cybercrime (177)'), href: 'tel:177', icon: PhoneCall, variant: 'secondary' },
        { label: t('tools.triage.actions.openStopNCII', 'Open StopNCII.org'), href: 'https://stopncii.org', icon: ExternalLink, variant: 'secondary', external: true }
      ]
    },
    {
      id: 'deepfakes',
      title: t('tools.triage.issues.deepfakes.title', 'AI-Generated Deepfakes & Edited Nude Photos'),
      law: t('tools.triage.issues.deepfakes.law', 'Anti-Voyeurism (RA 9995), Safe Spaces Act & Cyber Libel'),
      lawBadge: t('tools.triage.issues.deepfakes.lawBadge', 'AI & Digital Harm'),
      summary: t('tools.triage.issues.deepfakes.summary', 'Legal defense and takedowns when your face or likeness is edited onto explicit media.'),
      steps: [
        t('tools.triage.issues.deepfakes.step1', 'Do not engage with or pay anyone demanding money to remove the edited pictures.'),
        t('tools.triage.issues.deepfakes.step2', 'Capture clear screenshots of the source account, website links, chat logs, and timestamps.'),
        t('tools.triage.issues.deepfakes.step3', 'Submit the edited media to StopNCII.org to create cross-platform takedown hashes.'),
        t('tools.triage.issues.deepfakes.step4', 'Report the violating accounts directly to platform safety moderation teams (Facebook, Telegram, X, TikTok).'),
        t('tools.triage.issues.deepfakes.step5', 'Under Philippine law (RA 9995 & RA 11313), creating, possessing, or sharing non-consensual deepfakes carries criminal imprisonment and civil damages.')
      ],
      actions: [
        { label: t('tools.triage.actions.saveToLocker', 'Save Proof to Locker'), tab: 'evidence', icon: Lock, variant: 'primary' },
        { label: t('tools.triage.actions.reportCybercrime', 'Report to PNP Cybercrime (177)'), href: 'tel:177', icon: PhoneCall, variant: 'secondary' },
        { label: t('tools.triage.actions.stopNCIITool', 'StopNCII Takedown Tool'), href: 'https://stopncii.org', icon: ExternalLink, variant: 'secondary', external: true }
      ]
    },
    {
      id: 'doxxing',
      title: t('tools.triage.issues.doxxing.title', 'Doxxing & Unauthorized Sharing of Address / Phone'),
      law: t('tools.triage.issues.doxxing.law', 'Data Privacy Act (RA 10173) & Cybercrime Law (RA 10175)'),
      lawBadge: t('tools.triage.issues.doxxing.lawBadge', 'RA 10173'),
      summary: t('tools.triage.issues.doxxing.summary', 'Immediate safety steps when an abuser publicly leaks your private contact info, workplace, or home location.'),
      steps: [
        t('tools.triage.issues.doxxing.step1', 'Screenshot the exact posts, groups, or channels broadcasting your private contact numbers, address, or workplace.'),
        t('tools.triage.issues.doxxing.step2', 'File an urgent privacy violation takedown report directly on the social media platform hosting the post.'),
        t('tools.triage.issues.doxxing.step3', 'If you receive physical threats or strangers showing up, alert your local Barangay VAW Desk or PNP precinct for immediate patrol protection.'),
        t('tools.triage.issues.doxxing.step4', 'File a formal digital violation complaint with the National Privacy Commission (NPC) and NBI Cybercrime Division.')
      ],
      actions: [
        { label: t('tools.triage.actions.saveToLocker', 'Save Proof to Locker'), tab: 'evidence', icon: Lock, variant: 'primary' },
        { label: t('tools.triage.actions.viewHotlines', 'View Emergency Hotlines'), tab: 'directory', icon: PhoneCall, variant: 'secondary' },
        { label: t('tools.triage.actions.openSOS', 'Open Emergency SOS'), tab: 'sos', icon: ShieldAlert, variant: 'secondary' }
      ]
    },
    {
      id: 'online-harassment',
      title: t('tools.triage.issues.onlineHarassment.title', 'Online Harassment, Cyberstalking, or Persistent Unwanted Messages'),
      law: t('tools.triage.issues.onlineHarassment.law', 'Safe Spaces Act (RA 11313 / Bawal Bastos Law)'),
      lawBadge: t('tools.triage.issues.onlineHarassment.lawBadge', 'RA 11313'),
      summary: t('tools.triage.issues.onlineHarassment.summary', 'Protections against persistent unwanted sexual remarks, stalking, and threats in public or digital spaces.'),
      steps: [
        t('tools.triage.issues.onlineHarassment.step1', 'Save comprehensive screenshots showing all messages, profile URLs, and timestamps in your locker.'),
        t('tools.triage.issues.onlineHarassment.step2', 'Report and block the account on Facebook, Instagram, Viber, or TikTok.'),
        t('tools.triage.issues.onlineHarassment.step3', 'If the harasser is a classmate, teacher, coworker, or boss, file a formal complaint with your school or company Committee on Decorum and Investigation (CODI).'),
        t('tools.triage.issues.onlineHarassment.step4', 'Under RA 11313, online sexual harassment carries criminal penalties including fines and mandatory jail time.')
      ],
      actions: [
        { label: t('tools.triage.actions.saveToLocker', 'Save Proof to Locker'), tab: 'evidence', icon: Lock, variant: 'primary' },
        { label: t('tools.triage.actions.viewDirectory', 'View Emergency Directory'), tab: 'directory', icon: PhoneCall, variant: 'secondary' }
      ]
    },
    {
      id: 'domestic-vawc',
      title: t('tools.triage.issues.domesticVAWC.title', 'Physical Harm, Intimidation, or Threats from Partner / Ex'),
      law: t('tools.triage.issues.domesticVAWC.law', 'Anti-VAWC Law (RA 9262)'),
      lawBadge: t('tools.triage.issues.domesticVAWC.lawBadge', 'RA 9262'),
      summary: t('tools.triage.issues.domesticVAWC.summary', 'Emergency legal protection and safety orders against domestic violence, assault, or stalking by an intimate partner.'),
      steps: [
        t('tools.triage.issues.domesticVAWC.step1', 'Your physical safety is top priority: Go to a safe friend, trusted family member, or local barangay hall.'),
        t('tools.triage.issues.domesticVAWC.step2', 'Request a free 24-hour Barangay Protection Order (BPO) at the nearest Barangay VAW Desk to legally order the abuser to stay away.'),
        t('tools.triage.issues.domesticVAWC.step3', 'If you have injuries, get a free medical checkup and Medico-Legal Certificate at any government hospital or Women and Children Protection Unit (WCPU).'),
        t('tools.triage.issues.domesticVAWC.step4', 'Receive free legal aid through the Public Attorney\'s Office (PAO) for court-issued Temporary Protection Orders (TPO).')
      ],
      actions: [
        { label: t('tools.triage.actions.openSafetyPlan', 'Open Safety Plan & Go-Bag'), tab: 'safetyPlan', icon: FolderHeart, variant: 'primary' },
        { label: t('tools.triage.actions.callPNP', 'Call PNP-WCPC (177 / 911)'), href: 'tel:177', icon: PhoneCall, variant: 'secondary' },
        { label: t('tools.triage.actions.savePhotos', 'Save Photos / Record in Locker'), tab: 'evidence', icon: Lock, variant: 'secondary' }
      ]
    },
    {
      id: 'economic-abuse',
      title: t('tools.triage.issues.economicAbuse.title', 'Economic Abuse & Withholding Financial / Child Support'),
      law: t('tools.triage.issues.economicAbuse.law', 'Anti-VAWC Act (RA 9262, Section 5)'),
      lawBadge: t('tools.triage.issues.economicAbuse.lawBadge', 'RA 9262 Economic'),
      summary: t('tools.triage.issues.economicAbuse.summary', 'Legal remedies when a partner withholds necessary financial support, takes your money, or controls your income.'),
      steps: [
        t('tools.triage.issues.economicAbuse.step1', 'Keep records of all living expenses, unpaid child support, bank receipts, and messages where financial support is withheld or used to control you.'),
        t('tools.triage.issues.economicAbuse.step2', 'Under Section 5 of RA 9262, the deprivation or denial of financial support to a spouse, common-law partner, or child is a continuing criminal offense.'),
        t('tools.triage.issues.economicAbuse.step3', 'Request a Barangay Protection Order (BPO) or apply for a court-mandated Protection Order with a court directive for automatic salary deduction from the abuser\'s employer.'),
        t('tools.triage.issues.economicAbuse.step4', 'Consult with the Public Attorney\'s Office (PAO) or your City / Municipal Social Welfare and Development Office (CSWDO/DSWD) for free assistance.')
      ],
      actions: [
        { label: t('tools.triage.actions.saveRecords', 'Save Records in Locker'), tab: 'evidence', icon: Lock, variant: 'primary' },
        { label: t('tools.triage.actions.contactPAO', 'Contact PAO Legal Aid'), href: 'tel:0289299436', icon: Scale, variant: 'secondary' },
        { label: t('tools.triage.actions.viewSupport', 'View Support Hotlines'), tab: 'directory', icon: PhoneCall, variant: 'secondary' }
      ]
    },
    {
      id: 'bpo-walkthrough',
      title: t('tools.triage.issues.bpoWalkthrough.title', 'How to Apply for a Barangay Protection Order (BPO) & Court TPO'),
      law: t('tools.triage.issues.bpoWalkthrough.law', 'Step-by-Step Protection Order Guide'),
      lawBadge: t('tools.triage.issues.bpoWalkthrough.lawBadge', 'Legal Walkthrough'),
      summary: t('tools.triage.issues.bpoWalkthrough.summary', 'Complete guide on obtaining immediate free protection orders from your barangay or family court.'),
      steps: [
        t('tools.triage.issues.bpoWalkthrough.step1', 'Go to the Barangay Hall of the area where you live, where the incident occurred, or where you took refuge. No lawyer is needed.'),
        t('tools.triage.issues.bpoWalkthrough.step2', 'Approach the Barangay VAW Desk Officer or Punong Barangay. Inform them you are applying for an urgent Barangay Protection Order (BPO).'),
        t('tools.triage.issues.bpoWalkthrough.step3', 'State the acts of violence or threats. The Punong Barangay must issue the BPO on the same day, free of all filing fees.'),
        t('tools.triage.issues.bpoWalkthrough.step4', 'The BPO takes effect immediately and remains valid for 15 days, ordering the abuser to stop harassment and stay away from you.'),
        t('tools.triage.issues.bpoWalkthrough.step5', 'If the abuser violates the BPO, they can be immediately arrested by the police for contempt and criminal violation of RA 9262.'),
        t('tools.triage.issues.bpoWalkthrough.step6', 'Before the 15 days expire, you can apply for a court-issued Temporary Protection Order (TPO / PPO) at the Family Court with free legal assistance from PAO.')
      ],
      actions: [
        { label: t('tools.triage.actions.viewVAW', 'View VAW Directory'), tab: 'directory', icon: PhoneCall, variant: 'primary' },
        { label: t('tools.triage.actions.saveIncident', 'Save Incident Records'), tab: 'evidence', icon: Lock, variant: 'secondary' },
        { label: t('tools.triage.actions.openSOS', 'Open Emergency SOS'), tab: 'sos', icon: ShieldAlert, variant: 'secondary' }
      ]
    }
  ];

  const handleSendMessage = async (customPrompt) => {
    const promptToSend = typeof customPrompt === 'string' ? customPrompt : chatInput;
    if (!promptToSend || !promptToSend.trim()) return;

    const userMsg = { sender: 'user', text: promptToSend };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsAiLoading(true);

    try {
      // Pass recent conversation history for conversational context
      const historyContext = messages.slice(-4).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text
      }));

      const result = await AiTriageService.askLegalAssistant(promptToSend, language, historyContext);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: result.reply,
          actions: result.actions || [],
          isOffline: result.isOffline,
          lawBadge: result.lawBadge
        }
      ]);
    } catch (e) {
      console.error('AI query error:', e);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: t('tools.triage.errorFallback', 'Under Philippine law, your safety is protected. Please preserve all evidence in your Locker and report to authorities.'),
          actions: [
            { label: t('tools.triage.actions.saveToLocker', 'Save Proof to Locker'), tab: 'evidence', variant: 'primary' },
            { label: t('tools.triage.actions.callCybercrime', 'Call PNP Hotline (177)'), href: 'tel:177' }
          ],
          isOffline: true
        }
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleActionClick = (action) => {
    if (action.tab && onNavigate) {
      onNavigate(action.tab);
    } else if (action.href) {
      if (action.external) {
        window.open(action.href, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = action.href;
      }
    }
  };

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto', padding: 'clamp(10px, 2.5vw, 18px) clamp(10px, 2.5vw, 18px) 8px clamp(10px, 2.5vw, 18px)' }}>
      {/* Navigation tabs */}
      <div className="guide-nav-tabs">
        <button
          className={`btn guide-nav-tab-btn ${activeTab === 'triage' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('triage')}
        >
          <Compass size={15} />
          <span>{t('tools.triage.tabGuide', 'Step-by-Step Guide')}</span>
        </button>
        <button
          className={`btn guide-nav-tab-btn ${activeTab === 'chat' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('chat')}
        >
          <Bot size={15} />
          <span>{t('tools.triage.tabChat', 'Ask Questions')}</span>
        </button>
      </div>

      {activeTab === 'triage' && (
        <div>
          <div style={{ marginBottom: 14 }}>
            <h2 style={{ fontSize: 'clamp(17px, 4vw, 20px)', fontWeight: 700, margin: '0 0 3px 0', color: 'var(--text-primary)' }}>
              {t('tools.triage.guideHeading', 'What best describes your situation?')}
            </h2>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
              {t('tools.triage.guideSubheading', 'Choose an option below to view legal rights, protective steps, and direct actions under Philippine law.')}
            </p>
          </div>

          {/* Issue Cards Accordion Dropdowns */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
            {triageOptions.map((opt) => {
              const isOpen = selectedIssue?.id === opt.id;
              return (
                <div
                  key={opt.id}
                  className="guide-card"
                  style={{
                    borderColor: isOpen ? 'var(--google-blue)' : 'var(--border-divider)',
                    padding: 0,
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden'
                  }}
                >
                  {/* Clickable Header Trigger */}
                  <div
                    onClick={() => setSelectedIssue(isOpen ? null : opt)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 14px',
                      cursor: 'pointer',
                      background: isOpen ? 'var(--google-blue-surface)' : 'transparent',
                      gap: 10,
                      userSelect: 'none'
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedIssue(isOpen ? null : opt);
                      }
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 2 }}>
                        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {opt.title}
                        </span>
                        <span
                          className="brand-badge"
                          style={{
                            fontSize: '10.5px',
                            background: isOpen ? 'rgba(26,115,232,0.15)' : 'var(--bg-surface-variant)',
                            border: '1px solid var(--border-subtle)',
                            color: isOpen ? 'var(--google-blue)' : 'var(--text-secondary)'
                          }}
                        >
                          {opt.lawBadge}
                        </span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                        {opt.summary}
                      </div>
                    </div>
                    <ChevronDown
                      size={18}
                      color={isOpen ? 'var(--google-blue)' : 'var(--text-tertiary)'}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease'
                      }}
                    />
                  </div>

                  {/* Inline Expanded Dropdown Content */}
                  {isOpen && (
                    <div
                      style={{
                        padding: '14px 16px',
                        borderTop: '1px solid var(--border-divider)',
                        background: 'var(--bg-surface)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 12
                      }}
                    >
                      {/* Framework & Shield */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px', color: 'var(--google-blue)', fontWeight: 600 }}>
                          <Shield size={15} />
                          <span>{t('tools.triage.legalProtectionPrefix', 'Legal Protection:')} {opt.law}</span>
                        </div>
                      </div>

                      {/* Numbered Steps */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                        {opt.steps.map((step, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
                            <div
                              style={{
                                width: 22,
                                height: 22,
                                borderRadius: '50%',
                                background: 'var(--google-blue-surface)',
                                color: 'var(--google-blue)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                flexShrink: 0,
                                marginTop: 1
                              }}
                            >
                              {idx + 1}
                            </div>
                            <span style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.45 }}>
                              {step}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* 1-Tap Action Links */}
                      {opt.actions && opt.actions.length > 0 && (
                        <div
                          style={{
                            borderTop: '1px solid var(--border-divider)',
                            paddingTop: 12,
                            marginTop: 4
                          }}
                        >
                          <div className="guide-actions-list">
                            {opt.actions.map((act, actIdx) => {
                              const IconComponent = act.icon || Shield;
                              return (
                                <button
                                  key={actIdx}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleActionClick(act);
                                  }}
                                  className={`btn guide-action-btn ${act.variant === 'primary' ? 'btn-primary' : 'btn-secondary'}`}
                                >
                                  <IconComponent size={14} />
                                  <span>{act.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'chat' && (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', height: 'clamp(380px, 60vh, 520px)', boxShadow: 'var(--shadow-sm)' }}>
          {/* Chat Header Note */}
          <div style={{ padding: '8px 14px', background: 'var(--google-blue-surface)', borderBottom: '1px solid rgba(26, 115, 232, 0.2)', fontSize: '11.5px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={13} color="var(--google-blue)" style={{ flexShrink: 0 }} />
              <span>{t('tools.triage.chatHeaderNote', 'Private Local Legal Assistant • Sanitizes personal names & phone numbers automatically.')}</span>
            </div>
            <span
              data-testid="chat-connection-status"
              style={{
                fontSize: '10.5px',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: 'var(--radius-pill)',
                background: isOnline ? 'rgba(19, 115, 51, 0.12)' : 'rgba(176, 96, 0, 0.14)',
                color: isOnline ? 'var(--google-green, #137333)' : '#b06000',
                flexShrink: 0
              }}
            >
              {isOnline ? 'Online' : 'Offline Mode'}
            </span>
          </div>

          {/* Chat Messages */}
          <div style={{ flex: 1, padding: '12px 14px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  background: m.sender === 'user' ? 'var(--google-blue)' : 'var(--bg-surface-variant)',
                  color: m.sender === 'user' ? '#ffffff' : 'var(--text-primary)',
                  padding: '10px 14px',
                  borderRadius: '14px',
                  fontSize: '13px',
                  lineHeight: 1.5,
                  whiteSpace: 'pre-wrap',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8
                }}
              >
                <div>{renderFormattedText(m.text)}</div>

                {/* 1-Tap Action Recommendations */}
                {m.actions && m.actions.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                    {m.actions.map((act, actIdx) => (
                      <button
                        key={actIdx}
                        type="button"
                        onClick={() => handleActionClick(act)}
                        className={`btn ${act.variant === 'primary' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{
                          padding: '4px 10px',
                          fontSize: '11.5px',
                          minHeight: '28px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        {act.tab === 'evidence' && <Lock size={12} />}
                        {act.tab === 'sos' && <ShieldAlert size={12} />}
                        {act.href?.startsWith('tel:') && <PhoneCall size={12} />}
                        {act.external && <ExternalLink size={12} />}
                        <span>{act.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isAiLoading && (
              <div style={{ alignSelf: 'flex-start', background: 'var(--bg-surface-variant)', padding: '8px 12px', borderRadius: '14px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              {t('tools.triage.checkingRights', 'Checking Philippine legal rights and protection options...')}
              </div>
            )}
          </div>

          {/* Quick Prompt Starter Chips for new chats */}
          {messages.length <= 1 && (
            <div style={{ padding: '8px 12px', background: 'var(--bg-surface-variant)', borderTop: '1px solid var(--border-divider)' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                {t('tools.triage.commonQuestionsLabel', 'Common Questions (Tap to ask):')}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {quickPromptChips.map((chip, chipIdx) => (
                  <button
                    key={chipIdx}
                    type="button"
                    onClick={() => handleSendMessage(chip.query)}
                    className="btn btn-secondary"
                    style={{
                      padding: '4px 10px',
                      fontSize: '11.5px',
                      minHeight: '28px',
                      borderRadius: 'var(--radius-pill)',
                      textAlign: 'left'
                    }}
                  >
                    <span>{chip.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input box */}
          <div style={{ padding: '8px 10px', borderTop: '1px solid var(--border-divider)', display: 'flex', gap: 6, alignItems: 'center' }}>
            <input
              type="text"
              className="google-search-input"
              style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-pill)', padding: '7px 12px', background: 'var(--bg-surface)', fontSize: '13px', flex: 1 }}
              placeholder={t('tools.triage.chatPlaceholder', 'Ask a question in English, Tagalog, or Bisaya...')}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <button className="btn btn-primary" onClick={() => handleSendMessage()} style={{ borderRadius: '50%', width: 36, height: 36, padding: 0, flexShrink: 0, minHeight: '36px' }} aria-label={t('tools.triage.sendMessageAriaLabel', 'Send message')}>
              <Send size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
