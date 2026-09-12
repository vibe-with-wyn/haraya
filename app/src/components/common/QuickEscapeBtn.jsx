import React, { useEffect } from 'react';
import { LogOut } from 'lucide-react';
import { useTranslation } from '../../domain/i18n/language-context';

export default function QuickEscapeBtn() {
  const { t } = useTranslation();
  const triggerEscape = () => {
    // 1. Wipe in-memory session and replace history
    try {
      sessionStorage.clear();
      localStorage.removeItem('haraya_temp_session');
    } catch (e) {
      console.error(e);
    }
    // 2. Immediate redirect to neutral site
    window.location.replace('https://www.google.com');
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        triggerEscape();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="floating-panic-bar">
      <button
        id="quick-exit-btn"
        className="btn btn-panic"
        onClick={triggerEscape}
        title="Instantly leave this page and open Google"
        aria-label="Quick Exit to Google"
      >
        <LogOut size={16} />
        <span>{t('landing.quickExit', 'Quick Exit')}</span>
      </button>
    </div>
  );
}
