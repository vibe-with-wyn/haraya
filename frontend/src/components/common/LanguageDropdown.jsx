import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', subLabel: 'Standard English' },
  { code: 'tl', label: 'Tagalog', subLabel: 'Filipino' },
  { code: 'ceb', label: 'Cebuano', subLabel: 'Bisaya' },
  { code: 'ilo', label: 'Ilocano', subLabel: 'Ilokano' }
];

export default function LanguageDropdown({ currentLanguage, onLanguageChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedLang = LANGUAGES.find((l) => l.code === currentLanguage) || LANGUAGES[0];

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSelect = (code) => {
    onLanguageChange(code);
    setIsOpen(false);
  };

  return (
    <div className="custom-dropdown-container" ref={dropdownRef} style={{ position: 'relative' }}>
      {/* Trigger Button */}
      <button
        type="button"
        className="custom-dropdown-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="Select Language"
      >
        <Globe size={15} color="currentColor" style={{ flexShrink: 0, opacity: 0.8 }} />
        <span className="dropdown-lang-label">{selectedLang.label}</span>
        <ChevronDown size={14} color="currentColor" style={{ transition: 'transform 0.2s ease', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', opacity: 0.8 }} />
      </button>

      {/* Floating Material Popover Menu */}
      {isOpen && (
        <div className="custom-dropdown-menu" role="menu">
          <div className="dropdown-menu-header">Select Language / Wika</div>
          {LANGUAGES.map((lang) => {
            const isSelected = lang.code === currentLanguage;
            return (
              <button
                key={lang.code}
                type="button"
                className={`dropdown-menu-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelect(lang.code)}
                role="menuitem"
              >
                <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                  <span style={{ fontSize: '13.5px', fontWeight: isSelected ? 600 : 500, color: isSelected ? 'var(--google-blue)' : 'var(--text-primary)' }}>
                    {lang.label}
                  </span>
                  <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                    {lang.subLabel}
                  </span>
                </div>
                {isSelected && <Check size={16} color="var(--google-blue)" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
