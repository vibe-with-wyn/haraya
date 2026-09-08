import React, { useState, useEffect } from 'react';
import { ShieldAlert, Lock, Compass, PhoneCall, CheckSquare, ShieldCheck, ArrowUpRight, UserCheck, HeartHandshake, AlertCircle, Phone, UserPlus, Users, Send } from 'lucide-react';
import { ContactsService } from '../../domain/contacts/contacts.service';

export default function UserDashboard({ onNavigate }) {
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
    const distressMessage = `EMERGENCY! I am in danger right now. Please send help immediately.${mapsUrl ? ` My live GPS location: ${mapsUrl}` : ''} (Sent via Haraya Safety Network)`;

    const targetContact = contacts.length > 0 ? contacts[0] : '911';
    const smsUri = ContactsService.buildSmsUri(targetContact, distressMessage);
    window.location.href = smsUri;
  };

  return (
    <div style={{ padding: 'clamp(12px, 3.5vw, 20px) clamp(12px, 3.5vw, 20px) 30px clamp(12px, 3.5vw, 20px)', maxWidth: '840px', margin: '0 auto' }}>
      {/* Top Security Status Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--google-blue-surface)', padding: '10px 14px', borderRadius: 'var(--radius-md)', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={18} color="var(--google-blue)" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--google-blue)' }}>
              Private Session Active
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Saved only inside your phone • Locks when you leave
            </div>
          </div>
        </div>
        <span className="brand-badge" style={{ background: 'transparent', border: '1px solid rgba(26, 115, 232, 0.3)', color: 'var(--google-blue)', padding: '2px 8px', fontSize: '10.5px' }}>
          Works Offline
        </span>
      </div>

      {/* Emergency SOS Banner Card - One Tap Silent SMS */}
      <div
        onClick={handleOneTapSos}
        style={{
          background: 'linear-gradient(135deg, #d93025, #b31412)',
          color: '#ffffff',
          borderRadius: 'var(--radius-md)',
          padding: 'clamp(14px, 4vw, 20px)',
          marginBottom: 16,
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          transition: 'transform 0.15s ease',
          gap: 12
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Send size={22} color="#ffffff" />
          </div>
          <div>
            <div style={{ fontSize: 'clamp(16px, 4.2vw, 18px)', fontWeight: 700 }}>One-Tap Emergency SOS Message</div>
            <div style={{ fontSize: 'clamp(12px, 3vw, 13px)', opacity: 0.9 }}>
              {hasContacts
                ? `Tap to immediately send distress SMS with live GPS to ${contacts[0].name} (${contacts[0].phone || 'Primary'})`
                : 'Tap to send emergency distress SMS with live GPS (Fallback: 911)'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0, background: 'rgba(255,255,255,0.22)', padding: '8px 16px', borderRadius: 'var(--radius-pill)', fontSize: '13px', fontWeight: 600 }}>
          <Send size={14} />
          <span>Send SMS</span>
        </div>
      </div>

      {/* Trusted Contacts & GPS Dispatcher Trigger */}
      <div
        onClick={() => onNavigate('sos')}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-sm)',
          padding: '10px 16px',
          marginBottom: 20,
          cursor: 'pointer',
          flexWrap: 'wrap',
          gap: 10
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Users size={16} color={hasContacts ? 'var(--google-green)' : 'var(--google-yellow)'} />
          <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>
            {hasContacts ? (
              <>
                Contacts (<strong>{contacts.length}</strong>):{' '}
                <span style={{ color: 'var(--text-secondary)' }}>
                  {contacts.map((c) => c.name).join(', ')}
                </span>
              </>
            ) : (
              <span style={{ color: 'var(--text-secondary)' }}>
                No emergency contacts added yet (Fallback: <strong>911</strong>)
              </span>
            )}
          </span>
        </div>
        <span style={{ fontSize: '12.5px', color: 'var(--google-blue)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span>Live GPS & Dispatcher</span>
          <ArrowUpRight size={14} />
        </span>
      </div>

      {/* Quick Dashboard Grid */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ fontSize: '17px', fontWeight: 600, margin: 0, color: 'var(--text-primary)' }}>
          Your Safety Tools
        </h2>
        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
          100% Private on Device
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
              {evidenceCount > 0 ? `${evidenceCount} Saved` : 'Saved Files'}
            </span>
          </div>
          <div className="card-title">Private Evidence Locker</div>
          <p className="card-desc">
            Keep screenshots, photos, and voice notes safe on your phone with recorded dates and proof of authenticity.
          </p>
          <div style={{ fontSize: '12.5px', color: 'var(--google-blue)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>Open Locker &rarr;</span>
          </div>
        </div>

        {/* AI & Legal Triage Widget */}
        <div className="clean-card" onClick={() => onNavigate('triage')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div className="card-icon-wrapper" style={{ backgroundColor: 'var(--google-green-surface)', color: 'var(--google-green)', marginBottom: 0 }}>
              <Compass size={22} />
            </div>
            <span className="brand-badge" style={{ background: 'transparent', border: '1px solid rgba(52, 168, 83, 0.3)', color: 'var(--google-green)' }}>
              Legal Help
            </span>
          </div>
          <div className="card-title">Safety Guide & Legal Rights</div>
          <p className="card-desc">
            Step-by-step advice under Philippine law if someone is threatening to leak photos or hurting you at home.
          </p>
          <div style={{ fontSize: '12.5px', color: 'var(--google-green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>Start Guide &rarr;</span>
          </div>
        </div>

        {/* Philippine Hotlines Widget */}
        <div className="clean-card" onClick={() => onNavigate('directory')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div className="card-icon-wrapper" style={{ backgroundColor: 'var(--google-yellow-surface)', color: 'var(--google-yellow)', marginBottom: 0 }}>
              <PhoneCall size={22} />
            </div>
            <span className="brand-badge" style={{ background: 'var(--google-yellow-surface)', border: '1px solid rgba(176, 96, 0, 0.25)', color: 'var(--google-yellow)' }}>
              Direct Call
            </span>
          </div>
          <div className="card-title">Emergency Hotlines & Barangay Orders</div>
          <p className="card-desc">
            Verified phone numbers for 911, Women’s Police Desks, DSWD, and how to get a free 24-hour protection order.
          </p>
          <div style={{ fontSize: '12.5px', color: 'var(--google-yellow)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>View Hotlines &rarr;</span>
          </div>
        </div>

        {/* Go-Bag Safety Plan Widget */}
        <div className="clean-card" onClick={() => onNavigate('safetyPlan')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div className="card-icon-wrapper" style={{ backgroundColor: 'var(--google-blue-surface)', color: 'var(--google-blue)', marginBottom: 0 }}>
              <CheckSquare size={22} />
            </div>
            <span className="brand-badge" style={{ background: 'transparent', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
              {checklistProgress.packed}/{checklistProgress.total} Packed
            </span>
          </div>
          <div className="card-title">Escape & Go-Bag Checklist</div>
          <p className="card-desc">
            A quiet checklist of important documents (IDs, birth certificates), emergency money, and keys.
          </p>
          <div style={{ fontSize: '12.5px', color: 'var(--google-blue)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>View Checklist &rarr;</span>
          </div>
        </div>
      </div>
    </div>
  );
}
