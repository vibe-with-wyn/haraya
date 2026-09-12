import React, { useState, useMemo } from 'react';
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

export default function TriageWizard({ language, onBack, onNavigate }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('triage');
  const [selectedIssue, setSelectedIssue] = useState(null);

  // Chat state
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: t('tools.triage.chatWelcome', 'Hello. You can safely ask questions in Tagalog, English, or Bisaya. Any personal names or phone numbers are kept private and never saved online. What happened, and how can we help?')
    }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Quick prompt chips - dynamically translated
  const QUICK_PROMPT_CHIPS = useMemo(() => [
    { 
      label: t('tools.triage.quickPrompts.sextortion', '🛡️ Sextortion / Leaked Photos'), 
      query: t('tools.triage.quickPromptQueries.sextortion', 'Someone is threatening to post my private photos unless I pay or send more. What should I do?') 
    },
    { 
      label: t('tools.triage.quickPrompts.bpo', '⚠️ BPO Protection Order'), 
      query: t('tools.triage.quickPromptQueries.bpo', 'Paano kumuha ng Barangay Protection Order (BPO) para pigilan ang pananakot?') 
    },
    { 
      label: t('tools.triage.quickPrompts.childSupport', '⚖️ Child Support / Sustento'), 
      query: t('tools.triage.quickPromptQueries.childSupport', 'Hindi nagbibigay ng sustento ang tatay ng anak ko. Ano ang legal kong karapatan?') 
    },
    { 
      label: t('tools.triage.quickPrompts.doxxing', '📱 Online Harassment / Doxxing'), 
      query: t('tools.triage.quickPromptQueries.doxxing', 'Someone posted my phone number and home address online without my consent.') 
    }
  ], [t]);

  // Triage options - dynamically translated
  const triageOptions = useMemo(() => [
    {
      id: 'sextortion',
      title: 'Threats to Post Private Photos or Blackmail (Sextortion)',
      law: 'Anti-Photo & Video Voyeurism (RA 9995) & Cybercrime Law',
      lawBadge: 'RA 9995 / RA 10175',
      summary: 'Immediate protection against image-based extortion, demands for money, or leaks.',
      steps: [
        'DO NOT send money or more photos. Paying usually leads to higher demands and does not guarantee deletion.',
        'DO NOT delete the chat or conversation. Take full-screen screenshots showing the sender’s profile name, username, dates, and times.',
        'Save all screenshot proof directly to your Private Evidence Locker before blocking the abuser.',
        'Visit StopNCII.org (or TakeItDown for minors) to generate digital hashes that prevent your photos from being uploaded across major platforms.',
        'Report to the PNP Anti-Cybercrime Group (WCPC / ACG: 177) or NBI Cybercrime Division for criminal prosecution.'
      ],
      actions: [
        { label: 'Save Proof to Locker', tab: 'evidence', icon: Lock, variant: 'primary' },
        { label: 'Call PNP Cybercrime (177)', href: 'tel:177', icon: PhoneCall, variant: 'secondary' },
        { label: 'Open StopNCII.org', href: 'https://stopncii.org', icon: ExternalLink, variant: 'secondary', external: true }
      ]
    },
    {
      id: 'deepfakes',
      title: t('tools.triage.deepfakes.title', 'AI-Generated Deepfakes & Edited Nude Photos'),
      law: t('tools.triage.deepfakes.law', 'Anti-Voyeurism (RA 9995), Safe Spaces Act & Cyber Libel'),
      lawBadge: t('tools.triage.deepfakes.lawBadge', 'AI & Digital Harm'),
      summary: t('tools.triage.deepfakes.summary', 'Legal defense and takedowns when your face or likeness is edited onto explicit media.'),
      steps: [
        t('tools.triage.deepfakes.step1', 'Do not engage with or pay anyone demanding money to remove the edited pictures.'),
        t('tools.triage.deepfakes.step2', 'Capture clear screenshots of the source account, website links, chat logs, and timestamps.'),
        t('tools.triage.deepfakes.step3', 'Submit the edited media to StopNCII.org to create cross-platform takedown hashes.'),
        t('tools.triage.deepfakes.step4', 'Report the violating accounts directly to platform safety moderation teams (Facebook, Telegram, X, TikTok).'),
        t('tools.triage.deepfakes.step5', 'Under Philippine law (RA 9995 & RA 11313), creating, possessing, or sharing non-consensual deepfakes carries criminal imprisonment and civil damages.')
      ],
      actions: [
        { label: t('tools.triage.actions.saveToLocker', 'Save Proof to Locker'), tab: 'evidence', icon: Lock, variant: 'primary' },
        { label: t('tools.triage.actions.reportPnpCybercrime', 'Report to PNP Cybercrime (177)'), href: 'tel:177', icon: PhoneCall, variant: 'secondary' },
        { label: t('tools.triage.actions.stopNciiTool', 'StopNCII Takedown Tool'), href: 'https://stopncii.org', icon: ExternalLink, variant: 'secondary', external: true }
      ]
    },
    {
      id: 'doxxing',
      title: t('tools.triage.doxxing.title', 'Doxxing & Unauthorized Sharing of Address / Phone'),
      law: t('tools.triage.doxxing.law', 'Data Privacy Act (RA 10173) & Cybercrime Law (RA 10175)'),
      lawBadge: t('tools.triage.doxxing.lawBadge', 'RA 10173'),
      summary: t('tools.triage.doxxing.summary', 'Immediate safety steps when an abuser publicly leaks your private contact info, workplace, or home location.'),
      steps: [
        t('tools.triage.doxxing.step1', 'Screenshot the exact posts, groups, or channels broadcasting your private contact numbers, address, or workplace.'),
        t('tools.triage.doxxing.step2', 'File an urgent privacy violation takedown report directly on the social media platform hosting the post.'),
        t('tools.triage.doxxing.step3', 'If you receive physical threats or strangers showing up, alert your local Barangay VAW Desk or PNP precinct for immediate patrol protection.'),
        t('tools.triage.doxxing.step4', 'File a formal digital violation complaint with the National Privacy Commission (NPC) and NBI Cybercrime Division.')
      ],
      actions: [
        { label: t('tools.triage.actions.saveToLocker', 'Save Proof to Locker'), tab: 'evidence', icon: Lock, variant: 'primary' },
        { label: t('tools.triage.actions.viewHotlines', 'View Emergency Hotlines'), tab: 'directory', icon: PhoneCall, variant: 'secondary' },
        { label: t('tools.triage.actions.openSos', 'Open Emergency SOS'), tab: 'sos', icon: ShieldAlert, variant: 'secondary' }
      ]
    },
    {
      id: 'online-harassment',
      title: t('tools.triage.onlineHarassment.title', 'Online Harassment, Cyberstalking, or Persistent Unwanted Messages'),
      law: t('tools.triage.onlineHarassment.law', 'Safe Spaces Act (RA 11313 / Bawal Bastos Law)'),
      lawBadge: t('tools.triage.onlineHarassment.lawBadge', 'RA 11313'),
      summary: t('tools.triage.onlineHarassment.summary', 'Protections against persistent unwanted sexual remarks, stalking, and threats in public or digital spaces.'),
      steps: [
        t('tools.triage.onlineHarassment.step1', 'Save comprehensive screenshots showing all messages, profile URLs, and timestamps in your locker.'),
        t('tools.triage.onlineHarassment.step2', 'Report and block the account on Facebook, Instagram, Viber, or TikTok.'),
        t('tools.triage.onlineHarassment.step3', 'If the harasser is a classmate, teacher, coworker, or boss, file a formal complaint with your school or company Committee on Decorum and Investigation (CODI).'),
        t('tools.triage.onlineHarassment.step4', 'Under RA 11313, online sexual harassment carries criminal penalties including fines and mandatory jail time.')
      ],
      actions: [
        { label: t('tools.triage.actions.saveToLocker', 'Save Proof to Locker'), tab: 'evidence', icon: Lock, variant: 'primary' },
        { label: t('tools.triage.actions.viewDirectory', 'View Emergency Directory'), tab: 'directory', icon: PhoneCall, variant: 'secondary' }
      ]
    },
    {
      id: 'domestic-vawc',
      title: 'Physical Harm, Intimidation, or Threats from Partner / Ex',
      law: 'Anti-VAWC Law (RA 9262)',
      lawBadge: 'RA 9262',
      summary: 'Emergency legal protection and safety orders against domestic violence, assault, or stalking by an intimate partner.',
      steps: [
        'Your physical safety is top priority: Go to a safe friend, trusted family member, or local barangay hall.',
        'Request a free 24-hour Barangay Protection Order (BPO) at the nearest Barangay VAW Desk to legally order the abuser to stay away.',
        'If you have injuries, get a free medical checkup and Medico-Legal Certificate at any government hospital or Women and Children Protection Unit (WCPU).',
        'Receive free legal aid through the Public Attorney’s Office (PAO) for court-issued Temporary Protection Orders (TPO).'
      ],
      actions: [
        { label: 'Open Safety Plan & Go-Bag', tab: 'safetyPlan', icon: FolderHeart, variant: 'primary' },
        { label: 'Call PNP-WCPC (177 / 911)', href: 'tel:177', icon: PhoneCall, variant: 'secondary' },
        { label: 'Save Photos / Record in Locker', tab: 'evidence', icon: Lock, variant: 'secondary' }
      ]
    },
    {
      id: 'economic-abuse',
      title: 'Economic Abuse & Withholding Financial / Child Support',
      law: 'Anti-VAWC Act (RA 9262, Section 5)',
      lawBadge: 'RA 9262 Economic',
      summary: 'Legal remedies when a partner withholds necessary financial support, takes your money, or controls your income.',
      steps: [
        'Keep records of all living expenses, unpaid child support, bank receipts, and messages where financial support is withheld or used to control you.',
        'Under Section 5 of RA 9262, the deprivation or denial of financial support to a spouse, common-law partner, or child is a continuing criminal offense.',
        'Request a Barangay Protection Order (BPO) or apply for a court-mandated Protection Order with a court directive for automatic salary deduction from the abuser’s employer.',
        'Consult with the Public Attorney’s Office (PAO) or your City / Municipal Social Welfare and Development Office (CSWDO/DSWD) for free assistance.'
      ],
      actions: [
        { label: 'Save Records in Locker', tab: 'evidence', icon: Lock, variant: 'primary' },
        { label: 'Contact PAO Legal Aid', href: 'tel:0289299436', icon: Scale, variant: 'secondary' },
        { label: 'View Support Hotlines', tab: 'directory', icon: PhoneCall, variant: 'secondary' }
      ]
    },
    {
      id: 'bpo-walkthrough',
      title: t('tools.triage.bpoWalkthrough.title', 'How to Apply for a Barangay Protection Order (BPO) & Court TPO'),
      law: t('tools.triage.bpoWalkthrough.law', 'Step-by-Step Protection Order Guide'),
      lawBadge: t('tools.triage.bpoWalkthrough.lawBadge', 'Legal Walkthrough'),
      summary: t('tools.triage.bpoWalkthrough.summary', 'Complete guide on obtaining immediate free protection orders from your barangay or family court.'),
      steps: [
        t('tools.triage.bpoWalkthrough.step1', 'Go to the Barangay Hall of the area where you live, where the incident occurred, or where you took refuge. No lawyer is needed.'),
        t('tools.triage.bpoWalkthrough.step2', 'Approach the Barangay VAW Desk Officer or Punong Barangay. Inform them you are applying for an urgent Barangay Protection Order (BPO).'),
        t('tools.triage.bpoWalkthrough.step3', 'State the acts of violence or threats. The Punong Barangay must issue the BPO on the same day, free of all filing fees.'),
        t('tools.triage.bpoWalkthrough.step4', 'The BPO takes effect immediately and remains valid for 15 days, ordering the abuser to stop harassment and stay away from you.'),
        t('tools.triage.bpoWalkthrough.step5', 'If the abuser violates the BPO, they can be immediately arrested by the police for contempt and criminal violation of RA 9262.'),
        t('tools.triage.bpoWalkthrough.step6', 'Before the 15 days expire, you can apply for a court-issued Temporary Protection Order (TPO / PPO) at the Family Court with free legal assistance from PAO.')
      ],
      actions: [
        { label: t('tools.triage.actions.viewVawDirectory', 'View VAW Directory'), tab: 'directory', icon: PhoneCall, variant: 'primary' },
        { label: t('tools.triage.actions.saveIncidents', 'Save Incident Records'), tab: 'evidence', icon: Lock, variant: 'secondary' },
        { label: t('tools.triage.actions.openSos', 'Open Emergency SOS'), tab: 'sos', icon: ShieldAlert, variant: 'secondary' }
      ]
    }
  ], [t]);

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
          text: t('tools.triage.chatErrorFallback', 'Under Philippine law, your safety is protected. Please preserve all evidence in your Locker and report to authorities.'),
          actions: [
            { label: t('tools.triage.actions.saveToLocker', 'Save Proof to Locker'), tab: 'evidence', variant: 'primary' },
            { label: t('tools.triage.actions.callPnpCybercrime', 'Call PNP Hotline (177)'), href: 'tel:177' }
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
                          <span>{t('tools.triage.legalProtectionLabel', 'Legal Protection:')} {opt.law}</span>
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
          <div style={{ padding: '8px 14px', background: 'var(--google-blue-surface)', borderBottom: '1px solid rgba(26, 115, 232, 0.2)', fontSize: '11.5px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={13} color="var(--google-blue)" />
            <span>{t('tools.triage.chatHeader', 'Private Local Legal Assistant • Sanitizes personal names & phone numbers automatically.')}</span>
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
                <div>{m.text}</div>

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
              {t('tools.triage.chatLoading', 'Checking Philippine legal rights and protection options...')}
              </div>
            )}
          </div>

          {/* Quick Prompt Starter Chips for new chats */}
          {messages.length <= 1 && (
            <div style={{ padding: '8px 12px', background: 'var(--bg-surface-variant)', borderTop: '1px solid var(--border-divider)' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                {t('tools.triage.chatCommonQuestions', 'Common Questions (Tap to ask):')}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {QUICK_PROMPT_CHIPS.map((chip, chipIdx) => (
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
            <button className="btn btn-primary" onClick={() => handleSendMessage()} style={{ borderRadius: '50%', width: 36, height: 36, padding: 0, flexShrink: 0, minHeight: '36px' }} aria-label="Send message">
              <Send size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
