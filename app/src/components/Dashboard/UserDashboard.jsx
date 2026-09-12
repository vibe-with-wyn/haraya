import React, { useState, useEffect } from 'react';
import { ShieldAlert, Lock, Compass, PhoneCall, CheckSquare, ShieldCheck, ArrowUpRight, UserCheck, HeartHandshake, AlertCircle, Phone, UserPlus, Users, Send } from 'lucide-react';
import { ContactsService } from '../../domain/contacts/contacts.service';
import { useTranslation } from '../../domain/i18n/language-context';

export default function UserDashboard({ onNavigate }) {
  const { t } = useTranslation();
  const [evidenceCount, setEvidenceCount] = useState(0);
  const [checklistProgress, setChecklistProgress] = useState({ packed: 0, total: 8 });
  const [contacts, setContacts] = useState([]);
  const [location, setLocation] = useState(null);

  useEffect(() => {
    try {
      const savedEvidence = localStorage.getItem('haraya_evidence_items_v2') || localStorage.getItem('haraya_evidence_items');
      if (savedEvidence) {
        const items = JSON.parse(savedEvidence);
        setEvidenceCount(Array.isArray(items) ? items.length : 0);
      }

      const savedChecklist = localStorage.getItem('haraya_safety_checklist_v2') || localStorage.getItem('haraya_safety_checklist');
      if (savedChecklist) {
        const list = JSON.parse(savedChecklist);
        if (Array.isArray(list) && list.length > 0) {
          const packed = list.filter(i => i.checked).length;
          setChecklistProgress({ packed, total: list.length });
        }
      }

      const loadedContacts = ContactsService.getContacts();
      setContacts(loadedContacts);

      // Pre-fetch GPS for instant One-Tap SMS dispatch
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setLocation({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude
            });
          },
          (err) => {
            console.log('GPS pre-fetch skipped or denied:', err);
          },
          { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
        );
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const hasContacts = contacts.length > 0;

  const handleOneTapSos = () => {
    const mapsUrl = location ? `https://maps.google.com/?q=${location.lat},${location.lng}` : '';
    const baseDistress = t('dashboard.sosDistressMessage', 'EMERGENCY! I am in danger right now. Please send help immediately.');
    const distressMessage = `${baseDistress}${mapsUrl ? ` My live GPS location: ${mapsUrl}` : ''} (Sent via Haraya Safety Network)`;

    const targetContact = contacts.length > 0 ? contacts[0] : '911';
    const smsUri = ContactsService.buildSmsUri(targetContact, distressMessage);
    window.location.href = smsUri;
  };

  return (
    <div className="dashboard-container">
      {/* Top Security Status Badge */}
      <div className="dashboard-security-banner">
        <div className="dashboard-security-info">
          <ShieldCheck size={18} color="var(--google-blue)" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--google-blue)' }}>
              {t('dashboard.privateSession', 'Private Session Active')}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              {t('dashboard.privateSessionDesc', 'Saved only inside your phone • Locks when you leave')}
            </div>
          </div>
        </div>
        <span className="brand-badge" style={{ background: 'transparent', border: '1px solid rgba(26, 115, 232, 0.3)', color: 'var(--google-blue)', padding: '2px 8px', fontSize: '10.5px' }}>
          {t('dashboard.worksOffline', 'Works Offline')}
        </span>
      </div>

      {/* Emergency SOS Banner Card - One Tap Silent SMS */}
      <div className="dashboard-sos-card" onClick={handleOneTapSos}>
        <div className="dashboard-sos-main">
          <div className="dashboard-sos-icon">
            <Send size={20} color="#ffffff" />
          </div>
          <div>
            <div className="dashboard-sos-title">{t('dashboard.sosCardTitle', 'One-Tap Emergency SOS Message')}</div>
            <div className="dashboard-sos-subtitle">
              {hasContacts
                ? t('dashboard.sosCardSubtitleWithContact', `Tap to immediately send distress SMS with live GPS to ${contacts[0].name} (${contacts[0].phone || 'Primary'})`, { name: contacts[0].name, phone: contacts[0].phone || 'Primary' })
                : t('dashboard.sosCardSubtitleDefault', 'Tap to send emergency distress SMS with live GPS (Fallback: 911)')}
            </div>
          </div>
        </div>

        <div className="dashboard-sos-action">
          <Send size={14} />
          <span>{t('dashboard.sendSms', 'Send SMS')}</span>
        </div>
      </div>

      {/* Trusted Contacts & GPS Dispatcher Trigger */}
      <div className="dashboard-contacts-bar" onClick={() => onNavigate('sos')}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Users size={16} color={hasContacts ? 'var(--google-green)' : 'var(--google-yellow)'} />
          <span style={{ fontSize: '12.5px', color: 'var(--text-primary)' }}>
            {hasContacts ? (
              <>
                {t('dashboard.contactsLabel', `Contacts (${contacts.length}): `, { count: contacts.length })}
                <span style={{ color: 'var(--text-secondary)' }}>
                  {contacts.map((c) => c.name).join(', ')}
                </span>
              </>
            ) : (
              <span style={{ color: 'var(--text-secondary)' }}>
                {t('dashboard.noContactsLabel', 'No emergency contacts added yet (Fallback: 911)')}
              </span>
            )}
          </span>
        </div>
        <span style={{ fontSize: '12px', color: 'var(--google-blue)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span>{t('dashboard.liveGpsDispatcher', 'Live GPS & Dispatcher')}</span>
          <ArrowUpRight size={13} />
        </span>
      </div>

      {/* Quick Dashboard Grid */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ fontSize: '17px', fontWeight: 600, margin: 0, color: 'var(--text-primary)' }}>
          {t('dashboard.toolsHeading', 'Your Safety Tools')}
        </h2>
        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
          {t('dashboard.toolsSubheading', '100% Private on Device')}
        </span>
      </div>

      <div className="card-grid" style={{ marginTop: 0 }}>
        {/* Evidence Vault Widget */}
        <div className="clean-card" onClick={() => onNavigate('evidence')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div className="card-icon-wrapper" style={{ backgroundColor: 'var(--google-blue-surface)', color: 'var(--google-blue)', marginBottom: 0 }}>
              <Lock size={22} />
            </div>
            <span className="brand-badge" style={{ background: 'transparent', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
              {evidenceCount > 0
                ? t('dashboard.cards.evidence.badgeWithCount', `${evidenceCount} Saved`, { count: evidenceCount })
                : t('dashboard.cards.evidence.badgeEmpty', 'Saved Files')}
            </span>
          </div>
          <div className="card-title">{t('dashboard.cards.evidence.title', 'Private Evidence Locker')}</div>
          <p className="card-desc">
            {t('dashboard.cards.evidence.desc', 'Keep screenshots, photos, and voice notes safe on your phone with recorded dates and proof of authenticity.')}
          </p>
          <div style={{ fontSize: '12.5px', color: 'var(--google-blue)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>{t('dashboard.openLocker', 'Open Locker →')}</span>
          </div>
        </div>

        {/* AI & Legal Triage Widget */}
        <div className="clean-card" onClick={() => onNavigate('triage')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div className="card-icon-wrapper" style={{ backgroundColor: 'var(--google-green-surface)', color: 'var(--google-green)', marginBottom: 0 }}>
              <Compass size={22} />
            </div>
            <span className="brand-badge" style={{ background: 'transparent', border: '1px solid rgba(52, 168, 83, 0.3)', color: 'var(--google-green)' }}>
              {t('dashboard.cards.triage.badge', 'Legal Help')}
            </span>
          </div>
          <div className="card-title">{t('dashboard.cards.triage.title', 'Safety Guide & Legal Rights')}</div>
          <p className="card-desc">
            {t('dashboard.cards.triage.desc', 'Step-by-step advice under Philippine law if someone is threatening to leak photos or hurting you at home.')}
          </p>
          <div style={{ fontSize: '12.5px', color: 'var(--google-green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>{t('dashboard.startGuide', 'Start Guide →')}</span>
          </div>
        </div>

        {/* Philippine Hotlines Widget */}
        <div className="clean-card" onClick={() => onNavigate('directory')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div className="card-icon-wrapper" style={{ backgroundColor: 'var(--google-yellow-surface)', color: 'var(--google-yellow)', marginBottom: 0 }}>
              <PhoneCall size={22} />
            </div>
            <span className="brand-badge" style={{ background: 'var(--google-yellow-surface)', border: '1px solid rgba(176, 96, 0, 0.25)', color: 'var(--google-yellow)' }}>
              {t('dashboard.cards.directory.badge', 'Direct Call')}
            </span>
          </div>
          <div className="card-title">{t('dashboard.cards.directory.title', 'Emergency Hotlines & Barangay Orders')}</div>
          <p className="card-desc">
            {t('dashboard.cards.directory.desc', 'Verified phone numbers for 911, Women’s Police Desks, DSWD, and how to get a free 24-hour protection order.')}
          </p>
          <div style={{ fontSize: '12.5px', color: 'var(--google-yellow)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>{t('dashboard.viewHotlines', 'View Hotlines →')}</span>
          </div>
        </div>

        {/* Go-Bag Safety Plan Widget */}
        <div className="clean-card" onClick={() => onNavigate('safetyPlan')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div className="card-icon-wrapper" style={{ backgroundColor: 'var(--google-blue-surface)', color: 'var(--google-blue)', marginBottom: 0 }}>
              <CheckSquare size={22} />
            </div>
            <span className="brand-badge" style={{ background: 'transparent', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
              {t('dashboard.cards.safetyPlan.badge', `${checklistProgress.packed}/${checklistProgress.total} Packed`, { packed: checklistProgress.packed, total: checklistProgress.total })}
            </span>
          </div>
          <div className="card-title">{t('dashboard.cards.safetyPlan.title', 'Escape & Go-Bag Checklist')}</div>
          <p className="card-desc">
            {t('dashboard.cards.safetyPlan.desc', 'A quiet checklist of important documents (IDs, birth certificates), emergency money, and keys.')}
          </p>
          <div style={{ fontSize: '12.5px', color: 'var(--google-blue)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>{t('dashboard.viewChecklist', 'View Checklist →')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
