import React from 'react';
import { EyeOff, Sun, Moon } from 'lucide-react';
import HirayaIcon from '../common/HirayaIcon';
import LanguageDropdown from '../common/LanguageDropdown';
import { useTranslation } from '../../domain/i18n/language-context';

export default function Header({ language, setLanguage, onEnterStealth, activeTab, setActiveTab, theme, onToggleTheme }) {
  const { t } = useTranslation();

  return (
    <header className="google-header">
      <div className="brand-wrapper" onClick={() => setActiveTab('landing')}>
        <div className="brand-icon">
          <HirayaIcon size={24} />
        </div>
        <span className="brand-title">Haraya</span>
      </div>

      <div className="header-actions">
        {/* Custom Open-Source Styled Language Dropdown */}
        <LanguageDropdown
          currentLanguage={language}
          onLanguageChange={setLanguage}
        />

        {/* Theme Preference Toggle */}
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

        {/* Hide App in Notes Camouflage Trigger */}
        <button
          className="btn btn-secondary btn-header-stealth"
          onClick={onEnterStealth}
          title={t('header.hideAppTitle')}
          style={{ padding: '8px 16px', fontSize: '13px', minHeight: '38px' }}
        >
          <EyeOff size={15} style={{ flexShrink: 0 }} />
          <span className="header-btn-text">{t('header.hideApp')}</span>
        </button>
      </div>
    </header>
  );
}
