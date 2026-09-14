import React, { useState } from 'react';
import { Phone, PhoneCall, Shield, ArrowLeft } from 'lucide-react';
import { PHILIPPINE_HOTLINES, BPO_STEPS } from '../../data/philippineData';
import { useTranslation } from '../../domain/i18n/language-context';

export default function HotlineList({ onBack }) {
  const { t } = useTranslation();
  const [filterCategory, setFilterCategory] = useState('ALL');

  const filtered = filterCategory === 'ALL'
    ? PHILIPPINE_HOTLINES
    : PHILIPPINE_HOTLINES.filter(h => h.category === filterCategory);

  const categories = [
    { id: 'ALL', label: t('tools.directory.catAll', 'All Hotlines') },
    { id: 'EMERGENCY', label: t('tools.directory.catEmergency', '911 Emergency') },
    { id: 'POLICE', label: t('tools.directory.catPolice', 'Police & Women’s Desk') },
    { id: 'SOCIAL_WELFARE', label: t('tools.directory.catSocialWelfare', 'DSWD Crisis') },
    { id: 'LEGAL_AID', label: t('tools.directory.catLegalAid', 'Free Legal Aid (PAO)') },
    { id: 'CYBERCRIME', label: t('tools.directory.catCybercrime', 'Cybercrime / Blackmail') }
  ];

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', padding: 'clamp(10px, 2.5vw, 18px) clamp(10px, 2.5vw, 18px) 8px clamp(10px, 2.5vw, 18px)' }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 'clamp(19px, 4.5vw, 22px)', fontWeight: 700, marginBottom: 4, margin: '0 0 4px 0' }}>
          {t('tools.directory.title', 'Philippine Emergency Hotlines')}
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
          {t('tools.directory.subtitle', 'Verified 24/7 hotlines for immediate police response, cybercrime investigation, domestic violence protection, and free legal aid.')}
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
              <span style={{ fontSize: '15px', fontWeight: 600 }}>{t(`tools.directory.hotlines.${hotline.id}.name`, hotline.name)}</span>
              <span className="brand-badge" style={{ background: 'transparent', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>{t(`tools.directory.hotlines.${hotline.id}.badge`, hotline.badge)}</span>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 14, lineHeight: 1.4 }}>
              {t(`tools.directory.hotlines.${hotline.id}.description`, hotline.description)}
            </p>

            <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
              <a
                href={`tel:${hotline.phone.replace(/[^0-9]/g, '')}`}
                className="btn btn-primary"
                style={{ flex: 1, padding: '8px 12px', fontSize: '13px', minHeight: '38px' }}
              >
                <PhoneCall size={15} />
                <span>{t('tools.directory.callLabel', 'Call')} {hotline.phone}</span>
              </a>
              {hotline.altPhone && (
                <a
                  href={`tel:${hotline.altPhone.replace(/[^0-9]/g, '')}`}
                  className="btn btn-secondary"
                  style={{ padding: '8px 12px', fontSize: '13px', minHeight: '38px' }}
                  title={`${t('tools.directory.altPhoneLabel', 'Alternate phone:')} ${hotline.altPhone}`}
                >
                  <Phone size={15} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 24-Hour BPO (Barangay Protection Order) Step-by-Step Guide */}
      <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 'clamp(16px, 3.5vw, 24px)', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Shield size={20} />
          </div>
          <h3 style={{ fontSize: 'clamp(16px, 3.5vw, 18px)', fontWeight: 700, margin: 0 }}>{t('tools.directory.bpoSectionTitle', 'How to Get an Immediate 24-Hour Protection Order')}</h3>
        </div>
        <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: 16 }}>
          {t('tools.directory.bpoSectionDesc', 'Under Philippine law (RA 9262), your local Barangay Captain or official is required to issue a protection order within 24 hours of your request. It is 100% free.')}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          {BPO_STEPS.map((s) => (
            <div key={s.step} style={{ background: 'var(--bg-surface-variant)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-divider)' }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--google-blue)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px', marginBottom: 8 }}>
                {s.step}
              </div>
              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: 4 }}>{t(`tools.directory.bpoSteps.step${s.step}.title`, s.title)}</div>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>{t(`tools.directory.bpoSteps.step${s.step}.description`, s.description)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
