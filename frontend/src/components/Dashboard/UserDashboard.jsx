import React, { useState, useEffect } from 'react';
import { ShieldAlert, Lock, Compass, PhoneCall, CheckSquare, ShieldCheck, ArrowUpRight, UserCheck, HeartHandshake, AlertCircle } from 'lucide-react';

export default function UserDashboard({ onNavigate }) {
  const [evidenceCount, setEvidenceCount] = useState(0);
  const [checklistProgress, setChecklistProgress] = useState({ packed: 0, total: 8 });
  const [trustedContact, setTrustedContact] = useState(null);

  useEffect(() => {
    try {
      const savedEvidence = localStorage.getItem('haraya_evidence_items');
      if (savedEvidence) {
        const items = JSON.parse(savedEvidence);
        setEvidenceCount(Array.isArray(items) ? items.length : 0);
      }

      const savedChecklist = localStorage.getItem('haraya_safety_checklist');
      if (savedChecklist) {
        const list = JSON.parse(savedChecklist);
        if (Array.isArray(list) && list.length > 0) {
          const packed = list.filter(i => i.checked).length;
          setChecklistProgress({ packed, total: list.length });
        }
      }

      const savedContact = localStorage.getItem('haraya_trusted_contact');
      if (savedContact) {
        setTrustedContact(JSON.parse(savedContact));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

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

      {/* Emergency SOS Banner Card */}
      <div
        onClick={() => onNavigate('sos')}
        style={{
          background: 'linear-gradient(135deg, #d93025, #b31412)',
          color: '#ffffff',
          borderRadius: 'var(--radius-md)',
          padding: 'clamp(14px, 4vw, 20px)',
          marginBottom: 16,
          cursor: 'pointer',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          transition: 'transform 0.15s ease',
          gap: 10
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <ShieldAlert size={24} color="#ffffff" />
          </div>
          <div>
            <div style={{ fontSize: 'clamp(16px, 4.2vw, 18px)', fontWeight: 700 }}>One-Tap Emergency SOS</div>
            <div style={{ fontSize: 'clamp(12px, 3vw, 13px)', opacity: 0.9 }}>
              Send your live map location quietly to {trustedContact?.name || 'people you trust'} or 911
            </div>
          </div>
        </div>
        <ArrowUpRight size={20} color="#ffffff" style={{ flexShrink: 0 }} />
      </div>

      {/* Trusted Contact Quick Status */}
      {trustedContact && (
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
            cursor: 'pointer'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserCheck size={16} color="var(--google-green)" />
            <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>
              Primary Contact: <strong>{trustedContact.name}</strong> ({trustedContact.phone})
            </span>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--google-blue)', fontWeight: 500 }}>
            Configure &rarr;
          </span>
        </div>
      )}

      {/* Quick Dashboard Grid */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ fontSize: '17px', fontWeight: 600, margin: 0, color: 'var(--text-primary)' }}>
          Your Safety Tools
        </h2>
        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
          Encrypted on Device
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
              {evidenceCount > 0 ? `${evidenceCount} Protected` : 'Saved Files'}
            </span>
          </div>
          <div className="card-title">Private Evidence Locker</div>
          <p className="card-desc">
            Keep screenshots, photos, and voice notes safe on your phone with recorded dates and digital hash codes.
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
            <span className="brand-badge" style={{ background: 'transparent', border: '1px solid rgba(251, 188, 4, 0.4)', color: 'var(--google-yellow)' }}>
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
