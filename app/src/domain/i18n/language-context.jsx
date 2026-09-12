import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import en from '../../locales/en.json';
import tl from '../../locales/tl.json';
import ceb from '../../locales/ceb.json';
import ilo from '../../locales/ilo.json';

export const DICTIONARIES = { en, tl, ceb, ilo };
export const STORAGE_KEY = 'haraya_language';

export const SUPPORTED_LANGUAGES = [
  { value: 'en', label: 'English', subLabel: 'Standard English' },
  { value: 'tl', label: 'Tagalog', subLabel: 'Filipino' },
  { value: 'ceb', label: 'Cebuano', subLabel: 'Bisaya' },
  { value: 'ilo', label: 'Ilocano', subLabel: 'Ilokano' }
];

const LanguageContext = createContext(null);

export function LanguageProvider({ children, initialLanguage }) {
  const [language, setLanguageState] = useState(() => {
    if (initialLanguage && DICTIONARIES[initialLanguage]) {
      return initialLanguage;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && DICTIONARIES[saved]) return saved;
    } catch {
      // Fallback
    }
    return 'en';
  });

  useEffect(() => {
    if (initialLanguage && DICTIONARIES[initialLanguage]) {
      setLanguageState(initialLanguage);
    }
  }, [initialLanguage]);

  const setLanguage = useCallback((lang) => {
    if (DICTIONARIES[lang]) {
      setLanguageState(lang);
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch (e) {
        console.error('Failed to persist language:', e);
      }
    }
  }, []);

  // Safe translation resolver with dot notation and parameter interpolation
  const t = useCallback((key, defaultText = '', params = {}) => {
    const dict = DICTIONARIES[language] || DICTIONARIES.en;
    const fallbackDict = DICTIONARIES.en;

    const resolve = (d, path) => {
      if (!d || !path) return undefined;
      const parts = path.split('.');
      let current = d;
      for (const part of parts) {
        if (current && typeof current === 'object' && part in current) {
          current = current[part];
        } else {
          return undefined;
        }
      }
      return typeof current === 'string' ? current : undefined;
    };

    let text = resolve(dict, key) || resolve(fallbackDict, key) || defaultText || key;

    // Parameter replacement: {count}, {name}, etc.
    if (params && typeof params === 'object') {
      Object.keys(params).forEach((paramKey) => {
        text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(params[paramKey]));
      });
    }

    return text;
  }, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    t,
    languages: SUPPORTED_LANGUAGES
  }), [language, setLanguage, t]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    // Return graceful fallback if invoked outside of Provider
    return {
      language: 'en',
      setLanguage: () => {},
      t: (key, defaultText = '', params = {}) => {
        let text = defaultText || key;
        if (params && typeof params === 'object') {
          Object.keys(params).forEach((paramKey) => {
            text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(params[paramKey]));
          });
        }
        return text;
      },
      languages: SUPPORTED_LANGUAGES
    };
  }
  return context;
}

export const useLanguage = useTranslation;
