import React, { useState } from 'react';
import { Search, ShieldAlert, Lock, Compass, PhoneCall, CheckSquare, EyeOff, Smartphone, ChevronRight, AlertCircle, ShieldCheck, ArrowRight, BookOpen, HeartHandshake } from 'lucide-react';
import ToolsCarousel from './ToolsCarousel';
import { PHILIPPINE_HOTLINES, PHILIPPINE_LEGAL_STATUTES, BPO_STEPS } from '../../data/philippineData';
import { useTranslation } from '../../domain/i18n/language-context';

export default function LandingPage({ language, onEnterStealth, onOpenDashboard }) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');

  // Filter laws and hotlines based on search query
  const filteredLaws = PHILIPPINE_LEGAL_STATUTES.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.actNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredHotlines = PHILIPPINE_HOTLINES.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.phone.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Top Subtle Emergency Warning Strip */}
      <div style={{ width: '100%', background: 'var(--google-yellow-surface)', borderBottom: '1px solid var(--border-subtle)', padding: '10px 24px' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-primary)', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={16} color="var(--google-yellow)" />
            <span>{t('landing.emergencyNotice', "In Danger? Call 911 or PNP Women's Desk at 177 immediately.")}</span>
          </div>
          <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            {t('landing.quickExitInstruction', 'Tap Quick Exit anytime to immediately switch to Google.')}
          </span>
        </div>
      </div>

      {/* Main Hero Section */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 'clamp(28px, 6vw, 56px) 16px 40px 16px' }}>
        <div style={{ width: '100%', maxWidth: '780px', textAlign: 'center', marginBottom: 32 }}>
          {/* Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'transparent', border: '1px solid var(--border-subtle)', color: 'var(--google-blue)', padding: '4px 12px', borderRadius: '9999px', fontSize: '12.5px', fontWeight: 500, marginBottom: 16 }}>
            <HeartHandshake size={15} />
            <span>{t('landing.heroBadge', 'Safe, Private Help in the Philippines')}</span>
          </div>

          <h1 style={{ fontSize: 'clamp(26px, 6vw, 40px)', fontWeight: 500, letterSpacing: '-0.8px', lineHeight: 1.2, color: 'var(--text-primary)', marginBottom: 14 }}>
            {t('landing.heroTitle', 'A Quiet, Private Helper on Your Phone When You Need Safety & Support')}
          </h1>

          <p style={{ fontSize: 'clamp(14.5px, 3.8vw, 17px)', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '640px', margin: '0 auto 24px auto' }}>
            {t('landing.heroSubtitle', 'If someone is threatening to share your photos, blackmailing you online, or hurting you at home, Haraya helps you call for help, save proof secretly, and know your rights.')}
          </p>

          {/* Action Buttons (Responsive Group) */}
          <div className="hero-cta-group" style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
            <button className="btn btn-primary" onClick={onOpenDashboard} style={{ fontSize: '14.5px', padding: '12px 24px' }}>
              <Lock size={17} />
              <span>{t('landing.openDashboard', 'Open Safety App')}</span>
            </button>
            <button className="btn btn-secondary" onClick={onEnterStealth} style={{ fontSize: '14.5px', padding: '12px 24px' }}>
              <EyeOff size={17} />
              <span>{t('landing.hideInNotes', 'Hide in Notes')}</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="google-search-card" style={{ margin: '0 auto' }}>
            <Search size={20} color="var(--text-tertiary)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              className="google-search-input"
              placeholder={t('landing.searchPlaceholder', 'Search help (blackmail, photos, police, barangay order)...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search safety help and Philippine laws"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', fontWeight: 500, flexShrink: 0 }}
              >
                {t('landing.clearSearch', 'Clear')}
              </button>
            )}
          </div>
        </div>

        {/* Live Search Results (If Searching) */}
        {searchQuery && (
          <div style={{ width: '100%', maxWidth: '1120px', margin: '10px auto 40px auto' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 500, marginBottom: 16, color: 'var(--text-primary)' }}>
              {t('landing.searchResultsHeading', 'Help & Results for "{query}"', { query: searchQuery })}
            </h2>

            <div className="card-grid">
              {filteredLaws.map((law) => (
                <div key={law.actNumber} className="clean-card" onClick={onOpenDashboard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--google-blue)' }}>{law.actNumber}</span>
                    <span className="brand-badge">{t('landing.lawBadge', 'Philippine Law')}</span>
                  </div>
                  <div className="card-title">{law.title}</div>
                  <p className="card-desc">{law.summary}</p>
                  <div style={{ fontSize: '13px', color: 'var(--google-blue)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
                    <span>{t('landing.seeAction', 'See what to do in the app')}</span>
                    <ChevronRight size={14} />
                  </div>
                </div>
              ))}

              {filteredHotlines.map((hotline) => (
                <div key={hotline.id} className="clean-card">
                  <div className="card-title">{hotline.name}</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: hotline.color, margin: '4px 0 8px 0' }}>
                    {hotline.phone}
                  </div>
                  <p className="card-desc">{hotline.description}</p>
                  <a
                    href={`tel:${hotline.phone.replace(/[^0-9]/g, '')}`}
                    className="btn btn-primary"
                    style={{ alignSelf: 'flex-start', padding: '6px 16px', fontSize: '13px', minHeight: '36px', marginTop: 'auto' }}
                  >
                    <PhoneCall size={14} />
                    <span>{t('landing.callPrefix', 'Call')} {hotline.phone}</span>
                  </a>
                </div>
              ))}
            </div>

            {filteredLaws.length === 0 && filteredHotlines.length === 0 && (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '24px 0' }}>
                {t('landing.noResults', 'No results found. Try typing simple words like "blackmail", "pictures", "police", or "protection order".')}
              </p>
            )}
          </div>
        )}

        {/* Interactive Key Safety Tools Carousel */}
        <section style={{ width: '100%', maxWidth: '1120px', margin: '40px auto 20px auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <h2 style={{ fontSize: '24px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: 6 }}>
              {t('landing.whyHaraya', 'Key Safety Tools')}
            </h2>
            <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
              {t('landing.whyHarayaSubtitle', 'Everything works quietly inside your phone, even with weak or no internet.')}
            </p>
          </div>

          <ToolsCarousel onOpenDashboard={onOpenDashboard} />
        </section>

        {/* 24-Hour Barangay Protection Order (BPO) Guide */}
        <section style={{ width: '100%', maxWidth: '1120px', margin: '50px auto 30px auto', background: 'var(--bg-surface)', borderRadius: '20px', padding: 'clamp(20px, 4vw, 36px) clamp(16px, 3.5vw, 32px)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <BookOpen size={20} />
            </div>
            <h2 style={{ fontSize: 'clamp(18px, 4vw, 21px)', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
              {t('landing.bpo.title', 'How to Get an Immediate 24-Hour Protection Order')}
            </h2>
          </div>
          <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 24, maxWidth: '820px' }}>
            {t('landing.bpo.description', 'If someone in your home or a partner is hurting or threatening you, your local Barangay Captain is required by law (RA 9262) to give you a protection order within 24 hours. It is 100% free.')}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {BPO_STEPS.map((s) => (
              <div key={s.step} style={{ background: 'var(--bg-primary)', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--google-blue)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px', marginBottom: 10 }}>
                  {s.step}
                </div>
                <div style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: 6 }}>
                  {t(`landing.bpo.step${s.step}Title`, s.title)}
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {t(`landing.bpo.step${s.step}Desc`, s.description)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* PWA Installation Guide */}
        <section style={{ width: '100%', maxWidth: '1120px', margin: '0 auto 40px auto', background: 'var(--bg-surface)', borderRadius: '20px', padding: 'clamp(20px, 4vw, 32px) clamp(16px, 3.5vw, 32px)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Smartphone size={20} />
            </div>
            <h2 style={{ fontSize: 'clamp(18px, 4vw, 21px)', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
              {t('landing.pwa.title', 'Add to Your Phone Secretly')}
            </h2>
          </div>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 20 }}>
            {t('landing.pwa.description', 'You can install this to your home screen. It will look like a normal "Quick Notes" icon so nobody looking at your phone will notice.')}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            <div style={{ background: 'var(--bg-surface-variant)', padding: '18px 20px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '14.5px', color: 'var(--text-primary)', marginBottom: 8 }}>
                {/* Apple SVG Logo */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style={{ color: 'var(--text-primary)' }}>
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.66-.82 1.11-1.96.99-3.1-.96.04-2.12.64-2.8 1.44-.6.69-1.12 1.83-.98 2.94 1.07.08 2.16-.54 2.79-1.28z"/>
                </svg>
                <span>{t('landing.pwa.appleTitle', 'Apple iPhone (Safari)')}</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {t('landing.pwa.appleDesc', 'Tap the Share button (square with arrow) → Tap "Add to Home Screen".')}
              </p>
            </div>
            <div style={{ background: 'var(--bg-surface-variant)', padding: '18px 20px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '14.5px', color: 'var(--text-primary)', marginBottom: 8 }}>
                {/* Android SVG Logo */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style={{ color: 'var(--google-green)' }}>
                  <path d="M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h2v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V8H6v10zM3.5 8C2.67 8 2 8.67 2 9.5v7c0 .83.67 1.5 1.5 1.5S5 17.33 5 16.5v-7C5 8.67 4.33 8 3.5 8zm17 0c-.83 0-1.5.67-1.5 1.5v7c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-7c0-.83-.67-1.5-1.5-1.5zm-4.97-5.84l1.3-1.3c.2-.2.2-.51 0-.71-.2-.2-.51-.2-.71 0l-1.48 1.48C13.85 2.23 12.95 2 12 2c-.96 0-1.86.23-2.66.63L7.85 1.15c-.2-.2-.51-.2-.71 0-.2.2-.2.51 0 .71l1.31 1.31C6.97 4.26 6 6.01 6 8h12c0-1.99-.97-3.75-2.47-4.84zM10 5H9V4h1v1zm5 0h-1V4h1v1z"/>
                </svg>
                <span>{t('landing.pwa.androidTitle', 'Android Phone (Chrome)')}</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {t('landing.pwa.androidDesc', 'Tap the Three dots (menu) in Chrome → Tap "Install app" or "Add to Home screen".')}
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer style={{ width: '100%', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-subtle)', padding: '24px', textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
        <p style={{ marginBottom: 6 }}>
          {t('landing.footer.legalNotice', 'Haraya • Free and confidential support under Philippine Law (RA 9262, Safe Spaces Act, Voyeurism & Data Privacy).')}
        </p>
        <p style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
          {t('landing.footer.hotlinesNotice', "Emergency Numbers: 911 (National Emergency) • 177 (PNP Women's Desk) • 1343 (DSWD Crisis)")}
        </p>
      </footer>
    </div>
  );
}
