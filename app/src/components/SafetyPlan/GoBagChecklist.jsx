import React, { useState, useEffect } from 'react';
import { CheckSquare, Check, Plus, ArrowLeft, Trash2, ShieldCheck, Briefcase } from 'lucide-react';
import { useTranslation } from '../../domain/i18n/language-context';

const STORAGE_KEY = 'haraya_safety_checklist_v2';

export default function GoBagChecklist({ onBack }) {
  const { t, language: currentLanguage } = useTranslation();
  
  // Generate DEFAULT_ITEMS using translations
  const getDefaultItems = () => [
    { id: 1, title: t('tools.safetyPlan.defaultItems.item1', 'Valid Government IDs (National ID, PhilHealth, Passport, Driver\'s License, UMID, Postal ID)'), checked: false, category: 'DOCUMENTS' },
    { id: 2, title: t('tools.safetyPlan.defaultItems.item2', 'PSA Birth Certificates (Yours & Children\'s) and Marriage Certificate'), checked: false, category: 'DOCUMENTS' },
    { id: 3, title: t('tools.safetyPlan.defaultItems.item3', 'Legal & Protection Orders (BPO, TPO, PPO, Custody Papers, Lease/Title Deeds)'), checked: false, category: 'DOCUMENTS' },
    { id: 4, title: t('tools.safetyPlan.defaultItems.item4', 'Emergency Cash / Fare in small bills or coins, ATM cards, and Passbooks'), checked: false, category: 'FINANCIAL' },
    { id: 5, title: t('tools.safetyPlan.defaultItems.item5', 'House, Gate, Room, Locker, and Vehicle Spare Keys'), checked: false, category: 'ESSENTIALS' },
    { id: 6, title: t('tools.safetyPlan.defaultItems.item6', 'Fully Charged Power Bank, Charging Cables, and Spare Phone or SIM Card'), checked: false, category: 'ESSENTIALS' },
    { id: 7, title: t('tools.safetyPlan.defaultItems.item7', 'Prescription Medicines, First Aid Supplies, and Sanitary/Hygiene Essentials'), checked: false, category: 'MEDICAL' },
    { id: 8, title: t('tools.safetyPlan.defaultItems.item8', '1–2 Sets of Lightweight Clothes, Underwear, and Comfortable Footwear'), checked: false, category: 'ESSENTIALS' },
    { id: 9, title: t('tools.safetyPlan.defaultItems.item9', 'Children\'s Essentials (Milk/Formula, Diapers, Extra Clothes, if applicable)'), checked: false, category: 'FAMILY' },
    { id: 10, title: t('tools.safetyPlan.defaultItems.item10', 'Pre-identified Safe Destination (Trusted friend, family, Barangay VAW Desk, or Shelter)'), checked: false, category: 'SHELTER' }
  ];

  const [items, setItems] = useState(() => {
    try {
      // Clean up legacy storage key
      localStorage.removeItem('haraya_safety_checklist');

      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Auto-sanitize any stale cached items containing specific amounts or old text
          return parsed.map((item) => {
            if (
              item.id === 4 ||
              item.title?.includes('₱1,000') ||
              item.title?.includes('₱5,000') ||
              (item.title?.includes('Small Bills') && !item.title?.includes('coins'))
            ) {
              return {
                ...item,
                title: t('tools.safetyPlan.defaultItems.item4', 'Emergency Cash / Fare in small bills or coins, ATM cards, and Passbooks'),
                category: 'FINANCIAL'
              };
            }
            return item;
          });
        }
      }
    } catch (e) {
      console.error('Failed to load safety checklist:', e);
    }
    return getDefaultItems();
  });

  const [customItem, setCustomItem] = useState('');

  // Update default item translations when language changes
  useEffect(() => {
    const defaultItems = getDefaultItems();
    setItems(prevItems => 
      prevItems.map(item => {
        // Only update default items (id 1-10), preserve custom items and checked state
        if (item.id >= 1 && item.id <= 10 && item.category !== 'CUSTOM') {
          const updatedDefault = defaultItems.find(d => d.id === item.id);
          if (updatedDefault) {
            return { ...item, title: updatedDefault.title };
          }
        }
        return item;
      })
    );
  }, [currentLanguage]);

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

  const deleteItem = (id, e) => {
    e.stopPropagation();
    setItems(items.filter(i => i.id !== id));
  };

  const addCustomItem = () => {
    if (!customItem.trim()) return;
    setItems([...items, { id: Date.now(), title: customItem.trim(), checked: false, category: 'CUSTOM' }]);
    setCustomItem('');
  };

  const completedCount = items.filter(i => i.checked).length;
  const progressPercent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: 'clamp(10px, 2.5vw, 18px) clamp(10px, 2.5vw, 18px) 8px clamp(10px, 2.5vw, 18px)' }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 'clamp(19px, 4.5vw, 22px)', fontWeight: 700, marginBottom: 4, margin: '0 0 4px 0' }}>
          {t('tools.safetyPlan.title', 'Emergency Escape & Go-Bag')}
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
          {t('tools.safetyPlan.subtitle', 'A discrete checklist of essential items to prepare in case you need to leave quickly for your physical safety.')}
        </p>
      </div>

      {/* Progress Bar */}
      <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: 20, boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 600, marginBottom: 8 }}>
          <span>{t('tools.safetyPlan.progressLabel', 'Checklist Progress')}</span>
          <span>{t('tools.safetyPlan.progress', '{packed} of {total} items prepared', { packed: completedCount, total: items.length })} ({progressPercent}%)</span>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: 'var(--bg-surface-variant)', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progressPercent}%`, background: 'var(--google-green)', transition: 'width 0.3s ease' }} />
        </div>
      </div>

      {/* Add Item Input */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <input
          type="text"
          className="haraya-form-input"
          placeholder={t('tools.safetyPlan.addItemPlaceholder', 'Add your own item (e.g. Spare SIM card)...')}
          value={customItem}
          onChange={(e) => setCustomItem(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addCustomItem()}
          style={{ borderRadius: 'var(--radius-pill)' }}
        />
        <button className="btn btn-primary" onClick={addCustomItem}>
          <Plus size={16} />
          <span>{t('tools.safetyPlan.addBtn', 'Add')}</span>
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
              justifyContent: 'space-between',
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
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
                  fontSize: '13.5px',
                  color: item.checked ? 'var(--text-tertiary)' : 'var(--text-primary)',
                  textDecoration: item.checked ? 'line-through' : 'none',
                  lineHeight: 1.45
                }}
              >
                {item.title}
              </span>
            </div>

            {item.category === 'CUSTOM' && (
              <button
                type="button"
                onClick={(e) => deleteItem(item.id, e)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-tertiary)',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title={t('tools.safetyPlan.removeItemTooltip', 'Remove item')}
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
