import React from 'react';
import { EyeOff, Globe } from 'lucide-react';
import HirayaIcon from '../common/HirayaIcon';

export default function Header({ language, setLanguage, onEnterStealth, activeTab, setActiveTab }) {
  return (
    <header className="google-header">
      <div className="brand-wrapper" onClick={() => setActiveTab('landing')}>
        <div className="brand-icon">
          <HirayaIcon size={24} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="brand-title">Haraya</span>
          <span className="brand-badge">Safe Care</span>
        </div>
      </div>

      <div className="header-actions">
        {/* Dialect Selector */}
        <div className="header-lang-wrapper" style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#f1f3f4', padding: '6px 12px', borderRadius: '9999px' }}>
          <Globe size={15} color="#5f6368" style={{ flexShrink: 0 }} />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="header-lang-select"
            style={{ border: 'none', background: 'transparent', fontSize: '13px', fontWeight: 500, color: '#202124', outline: 'none', cursor: 'pointer' }}
            aria-label="Select Language"
          >
            <option value="en">English</option>
            <option value="tl">Tagalog</option>
            <option value="ceb">Cebuano</option>
            <option value="ilo">Ilocano</option>
          </select>
        </div>

        {/* Camouflage Stealth Mode Trigger */}
        <button
          className="btn btn-secondary btn-header-stealth"
          onClick={onEnterStealth}
          title="Disguise as Calculator"
          style={{ padding: '8px 16px', fontSize: '13px', minHeight: '38px' }}
        >
          <EyeOff size={15} style={{ flexShrink: 0 }} />
          <span className="header-btn-text">Stealth Mode</span>
        </button>
      </div>
    </header>
  );
}
