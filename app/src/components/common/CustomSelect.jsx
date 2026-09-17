import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

/**
 * CustomSelect - A Material 3-styled custom dropdown / select component
 * matching the sleek aesthetics of Haraya's LanguageDropdown.
 *
 * Props:
 * - options: Array<{ value: string|number, label: string, subLabel?: string, icon?: React.ElementType }>
 * - value: string|number (currently selected value)
 * - onChange: (value: string|number) => void
 * - placeholder?: string
 * - headerTitle?: string (header above list in menu)
 * - icon?: React.ElementType (optional prefix icon for the trigger)
 * - fullWidth?: boolean (whether trigger spans full container width)
 * - variant?: 'pill' | 'form' (pill for navigation/header, form for input fields)
 * - style?: React.CSSProperties
 * - menuStyle?: React.CSSProperties
 * - align?: 'left' | 'right'
 * - disabled?: boolean
 */
export default function CustomSelect({
  options = [],
  value,
  onChange,
  placeholder = 'Select option...',
  headerTitle,
  icon: DefaultIcon,
  fullWidth = false,
  variant = 'form',
  style = {},
  menuStyle = {},
  align = 'left',
  disabled = false,
  id,
  'aria-label': ariaLabel
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef(null);
  const listRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);
  const DisplayIcon = selectedOption?.icon || DefaultIcon;

  // Handle click outside and escape key
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (!isOpen) {
        if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
          if (containerRef.current && containerRef.current.contains(document.activeElement)) {
            event.preventDefault();
            setIsOpen(true);
            const currentIdx = options.findIndex((o) => o.value === value);
            setFocusedIndex(currentIdx >= 0 ? currentIdx : 0);
          }
        }
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setFocusedIndex((prev) => (prev < options.length - 1 ? prev + 1 : 0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setFocusedIndex((prev) => (prev > 0 ? prev - 1 : options.length - 1));
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < options.length) {
          handleSelect(options[focusedIndex].value);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, focusedIndex, options, value]);

  const handleSelect = (val) => {
    if (disabled) return;
    if (onChange) {
      onChange(val);
    }
    setIsOpen(false);
  };

  const triggerClass = [
    'custom-select-trigger',
    variant === 'pill' ? 'custom-select-pill' : 'custom-select-form',
    fullWidth ? 'custom-select-full' : '',
    isOpen ? 'open' : '',
    disabled ? 'disabled' : ''
  ].filter(Boolean).join(' ');

  return (
    <div
      className={`custom-select-container ${fullWidth ? 'custom-select-container-full' : ''}`}
      ref={containerRef}
      style={{
        position: 'relative',
        display: fullWidth ? 'block' : 'inline-block',
        width: fullWidth ? '100%' : 'auto',
        ...style
      }}
    >
      {/* Trigger Button */}
      <button
        id={id}
        type="button"
        className={triggerClass}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={ariaLabel || placeholder}
        disabled={disabled}
      >
        <div className="custom-select-label-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
          {DisplayIcon && (
            <DisplayIcon
              className="custom-select-icon"
              size={16}
              style={{
                flexShrink: 0,
                color: selectedOption ? 'var(--google-blue)' : 'var(--text-secondary)',
                opacity: 0.9
              }}
            />
          )}
          <span
            className="custom-select-label-text"
            style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              color: selectedOption ? 'var(--text-primary)' : 'var(--text-tertiary)',
              fontWeight: 500,
              fontSize: '13.5px'
            }}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>

        <ChevronDown
          className="custom-select-chevron"
          size={15}
          color="currentColor"
          style={{
            flexShrink: 0,
            marginLeft: '6px',
            opacity: 0.75,
            transition: 'transform 0.2s cubic-bezier(0, 0, 0.2, 1)',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)'
          }}
        />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div
          ref={listRef}
          className="custom-select-menu"
          role="listbox"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            [align === 'right' ? 'right' : 'left']: 0,
            minWidth: fullWidth ? '100%' : '200px',
            width: fullWidth ? '100%' : 'auto',
            ...menuStyle
          }}
        >
          {headerTitle && <div className="dropdown-menu-header">{headerTitle}</div>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isFocused = idx === focusedIndex;
              const ItemIcon = opt.icon;

              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`dropdown-menu-item ${isSelected ? 'selected' : ''} ${isFocused ? 'focused' : ''}`}
                  onClick={() => handleSelect(opt.value)}
                  onMouseEnter={() => setFocusedIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    padding: '10px 14px',
                    minHeight: 'auto'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', minWidth: 0, flex: 1 }}>
                    {ItemIcon && (
                      <ItemIcon
                        size={16}
                        style={{
                          flexShrink: 0,
                          color: isSelected ? 'var(--google-blue)' : 'var(--text-secondary)',
                          marginTop: '2px'
                        }}
                      />
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', minWidth: 0, flex: 1 }}>
                      <span
                        style={{
                          fontSize: 'clamp(12px, 3vw, 13.5px)',
                          fontWeight: isSelected ? 600 : 500,
                          color: isSelected ? 'var(--google-blue)' : 'var(--text-primary)',
                          whiteSpace: 'normal',
                          wordBreak: 'break-word',
                          lineHeight: '1.35'
                        }}
                      >
                        {opt.label}
                      </span>
                      {opt.subLabel && (
                        <span
                          style={{
                            fontSize: 'clamp(10.5px, 2.5vw, 11.5px)',
                            color: 'var(--text-secondary)',
                            marginTop: '2px',
                            whiteSpace: 'normal',
                            wordBreak: 'break-word',
                            lineHeight: '1.3'
                          }}
                        >
                          {opt.subLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  {isSelected && (
                    <Check
                      size={16}
                      color="var(--google-blue)"
                      style={{ flexShrink: 0, marginLeft: '12px', marginTop: '2px' }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
