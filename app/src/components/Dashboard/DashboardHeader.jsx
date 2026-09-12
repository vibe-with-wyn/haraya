import React from 'react';
import { Lock, Key, Sun, Moon } from 'lucide-react';
import HirayaIcon from '../common/HirayaIcon';
import LanguageDropdown from '../common/LanguageDropdown';
import { useTranslation } from '../../domain/i18n/language-context';

export default function DashboardHeader({ language, setLanguage, onLockSession, onOpenSecuritySettings, theme, onToggleTheme }) {
  const { t } = useTranslation();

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
          title={theme === 'dark' ? t('header.switchToLight') : t('header.switchToDark')}
          aria-label={theme === 'dark' ? t('header.switchToLight') : t('header.switchToDark')}
        >
          {theme === 'dark' ? (
            <Sun size={15} color="#fbbf24" fill="#fbbf24" strokeWidth={1.5} />
          ) : (
            <Moon size={15} color="#1e293b" fill="#1e293b" strokeWidth={1} />
          )}
          <span className="header-btn-text">{theme === 'dark' ? t('header.light') : t('header.dark')}</span>
        </button>

        {/* Security PINs Config */}
        <button
          className="btn btn-secondary"
          onClick={onOpenSecuritySettings}
          style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '36px' }}
          title={t('header.securityTitle')}
        >
          <Key size={15} color="var(--google-blue)" />
          <span className="header-btn-text">{t('header.security')}</span>
        </button>

        {/* Lock Session & Camouflage Button */}
        <button
          className="btn btn-secondary"
          onClick={onLockSession}
          style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '36px' }}
          title={t('header.lockAppTitle')}
        >
          <Lock size={14} />
          <span className="header-btn-text">{t('header.lockApp')}</span>
        </button>
      </div>
    </header>
  );
}
