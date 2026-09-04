import React, { useState } from 'react';
import { Phone, PhoneCall, Shield, FileText, CheckCircle2 } from 'lucide-react';
import { PHILIPPINE_HOTLINES, BPO_STEPS } from '../../data/philippineData';

export default function HotlineList() {
  const [filterCategory, setFilterCategory] = useState('ALL');

  const filtered = filterCategory === 'ALL'
    ? PHILIPPINE_HOTLINES
    : PHILIPPINE_HOTLINES.filter(h => h.category === filterCategory);

  return (
    <div style={{ maxWidth: '820px', margin: '20px auto', padding: '20px' }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: 4 }}>
          Verified Philippine Emergency Hotlines & Agencies
        </h2>
        <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>
          Direct official contacts for the Philippine National Police, DSWD, Public Attorney's Office, and NBI.
        </p>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {['ALL', 'EMERGENCY', 'POLICE', 'SOCIAL_WELFARE', 'LEGAL_AID', 'CYBERCRIME'].map((cat) => (
          <button
            key={cat}
            className={`btn ${filterCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: '12.5px', minHeight: '36px' }}
            onClick={() => setFilterCategory(cat)}
          >
            {cat.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Hotline Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginBottom: 36 }}>
        {filtered.map((hotline) => (
          <div key={hotline.id} className="clean-card" style={{ padding: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
              <span style={{ fontSize: '15px', fontWeight: 600 }}>{hotline.name}</span>
              <span className="brand-badge">{hotline.badge}</span>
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
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>How to Get an Immediate Barangay Protection Order (BPO)</h3>
        </div>
        <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: 16 }}>
          Under Section 14 of RA 9262, the Punong Barangay or Barangay Kagawad is legally required to issue a protective order within <strong>24 hours</strong> of application. Application is 100% free of charge.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          {BPO_STEPS.map((s) => (
            <div key={s.step} style={{ background: 'var(--bg-surface-variant)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-divider)' }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--google-blue)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px', marginBottom: 8 }}>
                {s.step}
              </div>
              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: 4 }}>{s.title}</div>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{s.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
