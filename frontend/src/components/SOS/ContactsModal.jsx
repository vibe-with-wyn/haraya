import React, { useState } from 'react';
import { X, UserPlus, Trash2, Phone, Users, ShieldCheck, Check } from 'lucide-react';
import { ContactsService } from '../../domain/contacts/contacts.service';

const RELATIONSHIP_TAGS = ['Sister', 'Family', 'Friend', 'Lawyer', 'Barangay', 'Work'];

export default function ContactsModal({ isOpen, onClose, contacts, onContactsChange }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [tag, setTag] = useState('Family');
  const [isAdding, setIsAdding] = useState(false);

  if (!isOpen) return null;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    const newContact = {
      id: 'c-' + Date.now(),
      name: name.trim(),
      phone: phone.trim().replace(/\s+/g, ''),
      relationship: tag
    };

    const updated = [...contacts, newContact];
    onContactsChange(updated);
    ContactsService.saveContacts(updated);

    setName('');
    setPhone('');
    setIsAdding(false);
  };

  const handleDelete = (id) => {
    const updated = contacts.filter((c) => c.id !== id);
    onContactsChange(updated);
    ContactsService.saveContacts(updated);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(3px)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--bg-primary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          width: '100%',
          maxWidth: '520px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-floating)',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-divider)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: '8px', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                Trusted Emergency Contacts
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0 }}>
                {contacts.length} contact{contacts.length !== 1 ? 's' : ''} saved privately on device
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '16px 20px', overflowY: 'auto', flex: 1 }}>
          {/* Add Contact Trigger or Form */}
          {!isAdding ? (
            <button
              onClick={() => setIsAdding(true)}
              className="btn btn-primary"
              style={{ width: '100%', padding: '10px 16px', fontSize: '13.5px', marginBottom: 16 }}
            >
              <UserPlus size={16} />
              <span>Add New Emergency Contact</span>
            </button>
          ) : (
            <form
              onSubmit={handleAdd}
              style={{
                background: 'var(--bg-surface-variant)',
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
                marginBottom: 16
              }}
            >
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 10 }}>
                Add Contact Details:
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
                <input
                  type="text"
                  className="haraya-form-input"
                  placeholder="Full Name (e.g. Ate Sarah / Atty. Cruz)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus
                />
                <input
                  type="tel"
                  className="haraya-form-input"
                  placeholder="Phone Number (e.g. 09171234567)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              {/* Tag Chips */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Tag:</span>
                {RELATIONSHIP_TAGS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTag(t)}
                    style={{
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '11.5px',
                      fontWeight: tag === t ? 600 : 500,
                      border: tag === t ? '1px solid var(--google-blue)' : '1px solid var(--border-subtle)',
                      background: tag === t ? 'var(--google-blue-surface)' : 'var(--bg-primary)',
                      color: tag === t ? 'var(--google-blue)' : 'var(--text-secondary)',
                      cursor: 'pointer'
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '13px', cursor: 'pointer', padding: '6px 12px' }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '6px 16px', fontSize: '13px', minHeight: '34px' }}>
                  Save Contact
                </button>
              </div>
            </form>
          )}

          {/* Contacts List */}
          {contacts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text-tertiary)' }}>
              <Users size={32} style={{ opacity: 0.4, marginBottom: 8 }} />
              <p style={{ fontSize: '13.5px', margin: '0 0 4px 0', color: 'var(--text-secondary)' }}>
                No emergency contacts added yet
              </p>
              <p style={{ fontSize: '12px', margin: 0 }}>
                When no contacts are added, emergency alerts automatically fallback to 911.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {contacts.map((c, idx) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    background: 'var(--bg-surface-variant)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-divider)'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {c.name}
                      </span>
                      {idx === 0 && (
                        <span className="brand-badge" style={{ fontSize: '10px', padding: '1px 6px', background: 'var(--google-green-surface)', color: 'var(--google-green)', border: 'none' }}>
                          Primary
                        </span>
                      )}
                      {c.relationship && (
                        <span className="brand-badge" style={{ fontSize: '10px', padding: '1px 6px', background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                          {c.relationship}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {c.phone}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <a
                      href={`tel:${c.phone.replace(/[^0-9+]/g, '')}`}
                      className="btn btn-secondary"
                      style={{ padding: '4px 8px', minHeight: '28px', fontSize: '12px' }}
                      title={`Call ${c.name}`}
                    >
                      <Phone size={13} />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: '6px' }}
                      title="Remove contact"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid var(--border-divider)',
            display: 'flex',
            justifyContent: 'flex-end',
            background: 'var(--bg-surface)'
          }}
        >
          <button
            onClick={onClose}
            className="btn btn-secondary"
            style={{ padding: '8px 20px', fontSize: '13px' }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
