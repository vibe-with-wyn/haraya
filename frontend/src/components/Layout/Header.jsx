import React from 'react';
import { EyeOff } from 'lucide-react';
import HirayaIcon from '../common/HirayaIcon';
import LanguageDropdown from '../common/LanguageDropdown';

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
        {/* Custom Open-Source Styled Language Dropdown */}
        <LanguageDropdown
          currentLanguage={language}
          onLanguageChange={setLanguage}
        />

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
