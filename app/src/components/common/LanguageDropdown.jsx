import React from 'react';
import { Globe } from 'lucide-react';
import CustomSelect from './CustomSelect';
import { useTranslation, SUPPORTED_LANGUAGES } from '../../domain/i18n/language-context';

export default function LanguageDropdown({ currentLanguage, onLanguageChange }) {
  const { language, setLanguage } = useTranslation();
  const selectedLanguage = currentLanguage || language;
  const handleSelect = onLanguageChange || setLanguage;

  return (
    <CustomSelect
      options={SUPPORTED_LANGUAGES}
      value={selectedLanguage}
      onChange={handleSelect}
      variant="pill"
      icon={Globe}
      headerTitle="Select Language / Wika"
      align="right"
      aria-label="Select Language"
    />
  );
}
