import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, renderHook, act } from '@testing-library/react';
import { LanguageProvider, useTranslation, DICTIONARIES } from '../domain/i18n/language-context';
import Header from '../components/Layout/Header';
import DashboardHeader from '../components/Dashboard/DashboardHeader';
import UserDashboard from '../components/Dashboard/UserDashboard';

describe('Multi-Language Localization Engine (i18n)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('guarantees that all 4 locales (en, tl, ceb, ilo) share identical key hierarchies', () => {
    const getKeys = (obj, prefix = '') => {
      let keys = [];
      for (const [key, val] of Object.entries(obj)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          keys = keys.concat(getKeys(val, fullKey));
        } else {
          keys.push(fullKey);
        }
      }
      return keys.sort();
    };

    const enKeys = getKeys(DICTIONARIES.en);
    const tlKeys = getKeys(DICTIONARIES.tl);
    const cebKeys = getKeys(DICTIONARIES.ceb);
    const iloKeys = getKeys(DICTIONARIES.ilo);

    // Verify all keys from English exist in Tagalog, Cebuano, and Ilocano
    expect(tlKeys).toEqual(enKeys);
    expect(cebKeys).toEqual(enKeys);
    expect(iloKeys).toEqual(enKeys);
  });

  it('preserves exact canonical English copy without alteration', () => {
    expect(DICTIONARIES.en.header.hideApp).toBe('Hide App');
    expect(DICTIONARIES.en.header.lockApp).toBe('Lock App');
    expect(DICTIONARIES.en.header.security).toBe('Security');
    expect(DICTIONARIES.en.dashboard.privateSession).toBe('Private Session Active');
    expect(DICTIONARIES.en.dashboard.worksOffline).toBe('Works Offline');
    expect(DICTIONARIES.en.dashboard.cards.evidence.title).toBe('Private Evidence Locker');
    expect(DICTIONARIES.en.dashboard.toolsHeading).toBe('Your Safety Tools');
  });

  it('translates strings dynamically based on selected language', () => {
    const wrapper = ({ children }) => <LanguageProvider>{children}</LanguageProvider>;
    const { result } = renderHook(() => useTranslation(), { wrapper });

    // 1. English
    expect(result.current.t('header.hideApp')).toBe('Hide App');
    expect(result.current.t('dashboard.privateSession')).toBe('Private Session Active');

    // 2. Tagalog
    act(() => {
      result.current.setLanguage('tl');
    });
    expect(result.current.language).toBe('tl');
    expect(result.current.t('header.hideApp')).toBe('Itago ang App');
    expect(result.current.t('dashboard.privateSession')).toBe('Aktibo ang Pribadong Sesyon');

    // 3. Cebuano
    act(() => {
      result.current.setLanguage('ceb');
    });
    expect(result.current.language).toBe('ceb');
    expect(result.current.t('header.hideApp')).toBe('Tagoa ang App');
    expect(result.current.t('dashboard.privateSession')).toBe('Aktibo ang Pribadong Sesyon');

    // 4. Ilocano
    act(() => {
      result.current.setLanguage('ilo');
    });
    expect(result.current.language).toBe('ilo');
    expect(result.current.t('header.hideApp')).toBe('Ilemmeng ti App');
    expect(result.current.t('dashboard.privateSession')).toBe('Aktibo ti Pribado a Sesyon');
  });

  it('interpolates parameters correctly', () => {
    const wrapper = ({ children }) => <LanguageProvider initialLanguage="en">{children}</LanguageProvider>;
    const { result } = renderHook(() => useTranslation(), { wrapper });

    const formatted = result.current.t('dashboard.sosCardSubtitleWithContact', '', {
      name: 'Maria',
      phone: '09171234567'
    });
    expect(formatted).toContain('Maria');
    expect(formatted).toContain('09171234567');
  });

  it('renders Header with translated strings', () => {
    const { rerender } = render(
      <LanguageProvider initialLanguage="en">
        <Header onEnterStealth={() => {}} setActiveTab={() => {}} theme="light" onToggleTheme={() => {}} />
      </LanguageProvider>
    );

    expect(screen.getByText('Hide App')).toBeInTheDocument();

    rerender(
      <LanguageProvider initialLanguage="tl">
        <Header onEnterStealth={() => {}} setActiveTab={() => {}} theme="light" onToggleTheme={() => {}} />
      </LanguageProvider>
    );

    expect(screen.getByText('Itago ang App')).toBeInTheDocument();
  });

  it('renders DashboardHeader and UserDashboard with translated strings in Cebuano', () => {
    render(
      <LanguageProvider initialLanguage="ceb">
        <DashboardHeader onLockSession={() => {}} onOpenSecuritySettings={() => {}} theme="light" onToggleTheme={() => {}} />
        <UserDashboard onNavigate={() => {}} />
      </LanguageProvider>
    );

    // DashboardHeader
    expect(screen.getByText('I-lock ang App')).toBeInTheDocument();
    expect(screen.getByText('Seguridad')).toBeInTheDocument();

    // UserDashboard
    expect(screen.getByText('Imong mga Gamit sa Kaluwasan')).toBeInTheDocument();
    expect(screen.getByText('Sekretong Tipiganan sa Ebidensya')).toBeInTheDocument();
    expect(screen.getByText('Moandar Bisan Walay Internet')).toBeInTheDocument();
  });
});
