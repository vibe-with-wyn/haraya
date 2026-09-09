import React from 'react';
import { Globe } from 'lucide-react';
import CustomSelect from './CustomSelect';

const LANGUAGES = [
  { value: 'en', label: 'English', subLabel: 'Standard English' },
  { value: 'tl', label: 'Tagalog', subLabel: 'Filipino' },
  { value: 'ceb', label: 'Cebuano', subLabel: 'Bisaya' },
  { value: 'ilo', label: 'Ilocano', subLabel: 'Ilokano' }
];

export default function LanguageDropdown({ currentLanguage, onLanguageChange }) {
  return (
    <CustomSelect
      options={LANGUAGES}
      value={currentLanguage}
      onChange={onLanguageChange}
      variant="pill"
      icon={Globe}
      headerTitle="Select Language / Wika"
      align="right"
      aria-label="Select Language"
    />
  );
}
