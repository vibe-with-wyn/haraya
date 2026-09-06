import React, { useState } from 'react';
import { Phone, PhoneCall, Shield, ArrowLeft } from 'lucide-react';
import { PHILIPPINE_HOTLINES, BPO_STEPS } from '../../data/philippineData';

export default function HotlineList({ onBack }) {
  const [filterCategory, setFilterCategory] = useState('ALL');

  const filtered = filterCategory === 'ALL'
    ? PHILIPPINE_HOTLINES
    : PHILIPPINE_HOTLINES.filter(h => h.category === filterCategory);

  const categories = [
    { id: 'ALL', label: 'All Hotlines' },
    { id: 'EMERGENCY', label: '911 Emergency' },
    { id: 'POLICE', label: 'Police & Women’s Desk' },
    { id: 'SOCIAL_WELFARE', label: 'DSWD Crisis' },
    { id: 'LEGAL_AID', label: 'Free Legal Aid (PAO)' },
    { id: 'CYBERCRIME', label: 'Cybercrime / Blackmail' }
  ];

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', padding: 'clamp(14px, 3.5vw, 20px)' }}>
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

      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 'clamp(19px, 4.5vw, 22px)', fontWeight: 700, marginBottom: 4, margin: '0 0 4px 0' }}>
          Emergency Numbers & Barangay Help
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
          Official contacts for the Philippine National Police, DSWD, Public Attorney's Office, and NBI.
        </p>
      </div>

      {/* Category Pills (Horizontal Scroll on Mobile) */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6, marginBottom: 18, WebkitOverflowScrolling: 'touch' }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`btn ${filterCategory === cat.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: '12.5px', minHeight: '34px', whiteSpace: 'nowrap', flexShrink: 0 }}
            onClick={() => setFilterCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Hotline Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))', gap: 12, marginBottom: 30 }}>
        {filtered.map((hotline) => (
          <div key={hotline.id} className="clean-card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
              <span style={{ fontSize: '15px', fontWeight: 600 }}>{hotline.name}</span>
              <span className="brand-badge" style={{ background: 'transparent', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>{hotline.badge}</span>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 14, lineHeight: 1.4 }}>
              {hotline.description}
            </p>

            <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
              <a
                href={`tel:${hotline.phone.replace(/[^0-9]/g, '')}`}
                className="btn btn-primary"
                style={{ flex: 1, padding: '8px 12px', fontSize: '13px', minHeight: '38px' }}
              >
                <PhoneCall size={15} />
                <span>Call {hotline.phone}</span>
              </a>
              {hotline.altPhone && (
                <a
                  href={`tel:${hotline.altPhone.replace(/[^0-9]/g, '')}`}
                  className="btn btn-secondary"
                  style={{ padding: '8px 12px', fontSize: '13px', minHeight: '38px' }}
                  title={`Alternate phone: ${hotline.altPhone}`}
                >
                  <Phone size={15} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 24-Hour BPO (Barangay Protection Order) Step-by-Step Guide */}
      <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <Shield size={22} color="var(--google-blue)" />
          <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>How to Get an Immediate 24-Hour Protection Order</h3>
        </div>
        <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: 16 }}>
          Under Philippine law (RA 9262), your local Barangay Captain or official is required to issue a protection order within <strong>24 hours</strong> of your request. It is 100% free.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          {BPO_STEPS.map((s) => (
            <div key={s.step} style={{ background: 'var(--bg-surface-variant)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-divider)' }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--google-blue)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px', marginBottom: 8 }}>
                {s.step}
              </div>
              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: 4 }}>{s.title}</div>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>{s.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
