import React from 'react';
import { ShieldCheck, Lock, ArrowLeft, Key } from 'lucide-react';
import HirayaIcon from '../common/HirayaIcon';
import LanguageDropdown from '../common/LanguageDropdown';

export default function DashboardHeader({ language, setLanguage, onLockSession, onExitToPublic, onOpenSecuritySettings }) {
  return (
    <header className="google-header" style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-primary)' }}>
      <div className="brand-wrapper" onClick={onExitToPublic}>
        <div className="brand-icon">
          <HirayaIcon size={24} />
        </div>
        <div>
          <span className="brand-title">Haraya</span>
          <span className="brand-badge" style={{ marginLeft: 8, background: 'var(--google-green-surface)', color: 'var(--google-green)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ShieldCheck size={12} />
            <span>Secured</span>
          </span>
        </div>
      </div>

      <div className="header-actions">
        {/* Custom Language Dropdown */}
        <LanguageDropdown
          currentLanguage={language}
          onLanguageChange={setLanguage}
        />

        {/* Security PINs Config */}
        <button
          className="btn btn-secondary"
          onClick={onOpenSecuritySettings}
          style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '36px' }}
          title="Security PIN Codes"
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

        {/* Exit to Public Landing */}
        <button
          className="btn btn-secondary"
          onClick={onExitToPublic}
          style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '36px' }}
          title="Return to Public Website"
        >
          <ArrowLeft size={14} />
          <span className="header-btn-text">Public Page</span>
        </button>
      </div>
    </header>
  );
}
