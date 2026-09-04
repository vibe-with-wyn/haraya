import React, { useState } from 'react';
import { CheckSquare, Shield, Check, Plus, AlertCircle } from 'lucide-react';

export default function GoBagChecklist() {
  const [items, setItems] = useState([
    { id: 1, title: 'Philippine Valid IDs (PhilSys National ID, Passport, Driver’s License, UMID)', checked: false, category: 'DOCUMENTS' },
    { id: 2, title: 'PSA Birth Certificates (Your own & Children’s)', checked: false, category: 'DOCUMENTS' },
    { id: 3, title: 'Marriage Certificate / Custody Papers / Title Deeds', checked: false, category: 'DOCUMENTS' },
    { id: 4, title: 'ATM Cards, Passbooks, and Emergency Cash in Small Bills (₱1,000–₱5,000)', checked: false, category: 'FINANCIAL' },
    { id: 5, title: 'Spare Keys (House, Room, Vehicle, Padlocks)', checked: false, category: 'ESSENTIALS' },
    { id: 6, title: 'Fully Charged Power Bank & Spare Charging Cables', checked: false, category: 'ESSENTIALS' },
    { id: 7, title: 'Essential Maintenance Medications / First Aid Kit / Child Formula', checked: false, category: 'MEDICAL' },
    { id: 8, title: 'Pre-identified Safe Shelter Location (Trusted friend, relative, or DSWD shelter)', checked: false, category: 'SHELTER' }
  ]);

  const [customItem, setCustomItem] = useState('');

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
    <div style={{ maxWidth: '780px', margin: '20px auto', padding: '20px' }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: 4 }}>
          Emergency Go-Bag & Escape Safety Plan
        </h2>
        <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>
          Items to pack discreetly in advance if you need to leave an abusive situation quickly.
        </p>
      </div>

      {/* Progress Bar */}
      <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: 20, boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 600, marginBottom: 8 }}>
          <span>Safety Plan Preparedness</span>
          <span>{completedCount} of {items.length} ({progressPercent}%)</span>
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
          style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '10px 14px' }}
          placeholder="Add custom essential item (e.g. Spare SIM card)..."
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
