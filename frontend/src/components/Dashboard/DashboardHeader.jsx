import React from 'react';
import { Lock, Key, Sun, Moon } from 'lucide-react';
import HirayaIcon from '../common/HirayaIcon';
import LanguageDropdown from '../common/LanguageDropdown';

export default function DashboardHeader({ language, setLanguage, onLockSession, onOpenSecuritySettings, theme, onToggleTheme }) {
  return (
    <header className="google-header" style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-primary)' }}>
      <div className="brand-wrapper">
        <div className="brand-icon">
          <HirayaIcon size={24} />
        </div>
        <span className="brand-title">Haraya</span>
      </div>

      <div className="header-actions">
        {/* Custom Language Dropdown */}
        <LanguageDropdown
          currentLanguage={language}
          onLanguageChange={setLanguage}
        />

        {/* Theme Preference Toggle (Dark / Light Mode) */}
        <button
          className="btn btn-secondary"
          onClick={onToggleTheme}
          style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '36px' }}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={15} color="#fdd663" /> : <Moon size={15} color="#5f6368" />}
          <span className="header-btn-text">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>

        {/* Security PINs Config */}
        <button
          className="btn btn-secondary"
          onClick={onOpenSecuritySettings}
          style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '36px' }}
          title="Secret Calculator Codes"
        >
          <Key size={14} />
          <span className="header-btn-text">PIN Codes</span>
        </button>

        {/* Lock Session & Camouflage Button */}
        <button
          className="btn btn-secondary"
          onClick={onLockSession}
          style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '36px' }}
          title="Lock and hide inside Calculator"
        >
          <Lock size={14} />
          <span className="header-btn-text">Lock App</span>
        </button>
      </div>
    </header>
  );
}
