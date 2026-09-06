import React, { useState, useEffect } from 'react';
import { CheckSquare, Check, Plus, ArrowLeft } from 'lucide-react';

const STORAGE_KEY = 'haraya_safety_checklist';

const DEFAULT_ITEMS = [
  { id: 1, title: 'Valid IDs (National ID, Passport, Driver’s License, UMID)', checked: false, category: 'DOCUMENTS' },
  { id: 2, title: 'PSA Birth Certificates (Yours & Children’s)', checked: false, category: 'DOCUMENTS' },
  { id: 3, title: 'Marriage Certificate / Custody Papers / Title Deeds', checked: false, category: 'DOCUMENTS' },
  { id: 4, title: 'ATM Cards, Passbooks, and Emergency Cash in Small Bills (₱1,000–₱5,000)', checked: false, category: 'FINANCIAL' },
  { id: 5, title: 'Spare Keys (House, Room, Vehicle, Padlocks)', checked: false, category: 'ESSENTIALS' },
  { id: 6, title: 'Fully Charged Power Bank & Spare Charging Cables', checked: false, category: 'ESSENTIALS' },
  { id: 7, title: 'Essential Maintenance Medications / First Aid Kit / Child Formula', checked: false, category: 'MEDICAL' },
  { id: 8, title: 'Pre-identified Safe Shelter Location (Trusted friend, relative, or shelter)', checked: false, category: 'SHELTER' }
];

export default function GoBagChecklist({ onBack }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load safety checklist:', e);
    }
    return DEFAULT_ITEMS;
  });

  const [customItem, setCustomItem] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save safety checklist:', e);
    }
  }, [items]);

  const toggleItem = (id) => {
    setItems(items.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
  };

  const addCustomItem = () => {
    if (!customItem.trim()) return;
    setItems([...items, { id: Date.now(), title: customItem.trim(), checked: false, category: 'CUSTOM' }]);
    setCustomItem('');
  };

  const completedCount = items.filter(i => i.checked).length;
  const progressPercent = Math.round((completedCount / items.length) * 100);

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: 'clamp(14px, 3.5vw, 20px)' }}>
      {/* Back Navigation Button */}
      {onBack && (
        <button
          onClick={onBack}
          className="btn btn-secondary"
          style={{ marginBottom: 16, padding: '6px 14px', fontSize: '13px' }}
        >
          <ArrowLeft size={15} />
          <span>Back to Dashboard</span>
        </button>
      )}

      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 'clamp(19px, 4.5vw, 22px)', fontWeight: 700, marginBottom: 4, margin: '0 0 4px 0' }}>
          Escape & Go-Bag Checklist
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
          Important items to pack in advance if you ever need to leave quickly and safely.
        </p>
      </div>

      {/* Progress Bar */}
      <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: 20, boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 600, marginBottom: 8 }}>
          <span>Checklist Progress</span>
          <span>{completedCount} of {items.length} packed ({progressPercent}%)</span>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: 'var(--bg-surface-variant)', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progressPercent}%`, background: 'var(--google-green)', transition: 'width 0.3s ease' }} />
        </div>
      </div>

      {/* Add Item Input */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <input
          type="text"
          className="google-search-input"
          style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', background: 'var(--bg-surface-variant)', color: 'var(--text-primary)' }}
          placeholder="Add your own item (e.g. Spare SIM card)..."
          value={customItem}
          onChange={(e) => setCustomItem(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addCustomItem()}
        />
        <button className="btn btn-primary" onClick={addCustomItem}>
          <Plus size={16} />
          <span>Add</span>
        </button>
      </div>

      {/* Checklist Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => toggleItem(item.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              background: item.checked ? 'var(--google-green-surface)' : 'var(--bg-primary)',
              border: '1px solid',
              borderColor: item.checked ? '#b7e1cd' : 'var(--border-divider)',
              cursor: 'pointer',
              transition: 'background-color 0.15s ease'
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                border: '1.5px solid',
                borderColor: item.checked ? 'var(--google-green)' : 'var(--border-subtle)',
                background: item.checked ? 'var(--google-green)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              {item.checked && <Check size={14} color="#ffffff" />}
            </div>
            <span
              style={{
                fontSize: '14px',
                color: item.checked ? 'var(--text-tertiary)' : 'var(--text-primary)',
                textDecoration: item.checked ? 'line-through' : 'none',
                lineHeight: 1.4
              }}
            >
              {item.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
