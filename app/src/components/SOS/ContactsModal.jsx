import React, { useState } from 'react';
import { X, UserPlus, Trash2, Phone, Users, ShieldCheck, Check, MessageSquare, ExternalLink, Smartphone, MessageCircle } from 'lucide-react';
import { ContactsService } from '../../domain/contacts/contacts.service';
import { useTranslation } from '../../domain/i18n/language-context';

const RELATIONSHIP_TAGS = ['Sister', 'Family', 'Friend', 'Lawyer', 'Barangay', 'Work'];

export default function ContactsModal({ isOpen, onClose, contacts, onContactsChange }) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [messengerHandle, setMessengerHandle] = useState('');
  const [viberNumber, setViberNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [tag, setTag] = useState('Family');
  const [showMorePlatforms, setShowMorePlatforms] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  if (!isOpen) return null;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim() || (!phone.trim() && !messengerHandle.trim())) {
      alert(t('tools.contacts.alertValidation', 'Please enter at least a phone number or a Facebook Messenger username.'));
      return;
    }

    const newContact = {
      id: 'c-' + Date.now(),
      name: name.trim(),
      phone: phone.trim().replace(/\s+/g, ''),
      messengerHandle: messengerHandle.trim().replace(/^@/, ''),
      viberNumber: viberNumber.trim() || phone.trim(),
      whatsappNumber: whatsappNumber.trim() || phone.trim(),
      relationship: tag
    };

    const updated = [...contacts, newContact];
    onContactsChange(updated);
    ContactsService.saveContacts(updated);

    setName('');
    setPhone('');
    setMessengerHandle('');
    setViberNumber('');
    setWhatsappNumber('');
    setShowMorePlatforms(false);
    setIsAdding(false);
  };

  const handleDelete = (id) => {
    const updated = contacts.filter((c) => c.id !== id);
    onContactsChange(updated);
    ContactsService.saveContacts(updated);
  };

  return (
    <div className="haraya-modal-overlay" onClick={onClose}>
      <div
        className="haraya-modal-card"
        style={{ maxWidth: '540px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-divider)',
            background: 'var(--bg-surface)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: '8px', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                {t('tools.contacts.title', 'Trusted Emergency Contacts')}
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0 }}>
                {t('tools.contacts.subtitle', '{count} contact(s) saved privately on this device').replace('{count}', contacts.length)}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'var(--bg-surface-variant)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px'
            }}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="haraya-modal-body" style={{ padding: '16px 20px' }}>
          {/* Add Contact Trigger or Form */}
          {!isAdding ? (
            <button
              onClick={() => setIsAdding(true)}
              className="btn btn-primary"
              style={{ width: '100%', padding: '10px 16px', fontSize: '13.5px', marginBottom: 16 }}
            >
              <UserPlus size={16} />
              <span>{t('tools.contacts.addNew', 'Add New Emergency Contact')}</span>
            </button>
          ) : (
            <form
              onSubmit={handleAdd}
              style={{
                background: 'var(--bg-surface-variant)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                marginBottom: 16
              }}
            >
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 10 }}>
                {t('tools.contacts.addTitle', 'Add Trusted Contact:')}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    {t('tools.contacts.nameLabel', 'Contact Name *')}
                  </label>
                  <input
                    type="text"
                    className="haraya-form-input"
                    placeholder={t('tools.contacts.namePlaceholder', 'Full Name (e.g. Ate Sarah / Atty. Cruz / Mama)')}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoFocus
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    {t('tools.contacts.phoneLabel', 'Mobile Number (for Cellular SMS & Call)')}
                  </label>
                  <input
                    type="tel"
                    className="haraya-form-input"
                    placeholder={t('tools.contacts.phonePlaceholder', 'e.g. 09171234567')}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    {t('tools.contacts.messengerLabel', 'Facebook Messenger Username or Link (Optional)')}
                  </label>
                  <input
                    type="text"
                    className="haraya-form-input"
                    placeholder={t('tools.contacts.messengerPlaceholder', 'e.g. m.me/sarah_cruz or username (Works on Free Data / Wi-Fi)')}
                    value={messengerHandle}
                    onChange={(e) => setMessengerHandle(e.target.value)}
                  />
                  <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: 2, display: 'block' }}>
                    {t('tools.contacts.messengerSubtext', 'Allows 1-tap emergency dispatch over Messenger even if you have no mobile load.')}
                  </span>
                </div>

                {/* More Channels Toggle */}
                {!showMorePlatforms ? (
                  <button
                    type="button"
                    onClick={() => setShowMorePlatforms(true)}
                    style={{ background: 'none', border: 'none', color: 'var(--google-blue)', fontSize: '12px', cursor: 'pointer', textAlign: 'left', padding: '2px 0', fontWeight: 600 }}
                  >
                    {t('tools.contacts.moreChannels', '+ Add Viber or WhatsApp numbers (optional)')}
                  </button>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 4 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                        {t('tools.contacts.viberLabel', 'Viber Number')}
                      </label>
                      <input
                        type="tel"
                        className="haraya-form-input"
                        placeholder={t('tools.contacts.viberPlaceholder', 'e.g. 09171234567')}
                        value={viberNumber}
                        onChange={(e) => setViberNumber(e.target.value)}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                        {t('tools.contacts.whatsappLabel', 'WhatsApp Number')}
                      </label>
                      <input
                        type="tel"
                        className="haraya-form-input"
                        placeholder={t('tools.contacts.whatsappPlaceholder', 'e.g. 09171234567')}
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Tag Chips */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{t('tools.contacts.tagLabel', 'Tag:')}</span>
                {RELATIONSHIP_TAGS.map((tagKey) => (
                  <button
                    key={tagKey}
                    type="button"
                    onClick={() => setTag(tagKey)}
                    style={{
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '11.5px',
                      fontWeight: tag === tagKey ? 600 : 500,
                      border: tag === tagKey ? '1px solid var(--google-blue)' : '1px solid var(--border-subtle)',
                      background: tag === tagKey ? 'var(--google-blue-surface)' : 'var(--bg-primary)',
                      color: tag === tagKey ? 'var(--google-blue)' : 'var(--text-secondary)',
                      cursor: 'pointer'
                    }}
                  >
                    {t(`tools.contacts.tags.${tagKey}`, tagKey)}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '13px', cursor: 'pointer', padding: '6px 12px' }}
                >
                  {t('tools.contacts.cancelBtn', 'Cancel')}
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '6px 16px', fontSize: '13px', minHeight: '34px' }}>
                  {t('tools.contacts.saveBtn', 'Save Contact')}
                </button>
              </div>
            </form>
          )}

          {/* Contacts List */}
          {contacts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text-tertiary)' }}>
              <Users size={32} style={{ opacity: 0.4, marginBottom: 8 }} />
              <p style={{ fontSize: '13.5px', margin: '0 0 4px 0', color: 'var(--text-primary)', fontWeight: 600 }}>
                {t('tools.contacts.emptyTitle', 'No emergency contacts added yet')}
              </p>
              <p style={{ fontSize: '12px', margin: 0, color: 'var(--text-secondary)' }}>
                {t('tools.contacts.emptyDesc', 'When no contacts are added, emergency alerts automatically fallback to 911 dispatch.')}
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
                    padding: '12px 14px',
                    background: 'var(--bg-surface-variant)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-divider)',
                    flexWrap: 'wrap',
                    gap: 8
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {c.name}
                      </span>
                      {idx === 0 && (
                        <span className="brand-badge" style={{ fontSize: '10px', padding: '1px 6px', background: 'var(--google-green-surface)', color: 'var(--google-green)', border: 'none' }}>
                          {t('tools.sos.primaryBadge', 'Primary')}
                        </span>
                      )}
                      {c.relationship && (
                        <span className="brand-badge" style={{ fontSize: '10px', padding: '1px 6px', background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                          {t(`tools.contacts.tags.${c.relationship}`, c.relationship)}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      {c.phone && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Smartphone size={12} />
                          {c.phone}
                        </span>
                      )}
                      {c.messengerHandle && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--google-blue)' }}>
                          <MessageSquare size={12} />
                          Messenger
                        </span>
                      )}
                      {c.viberNumber && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#7360f2' }}>
                          <MessageCircle size={12} />
                          Viber
                        </span>
                      )}
                      {c.whatsappNumber && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#25D366' }}>
                          <MessageSquare size={12} />
                          WhatsApp
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {c.phone && (
                      <a
                        href={`tel:${c.phone.replace(/[^0-9+]/g, '')}`}
                        className="btn btn-secondary"
                        style={{ padding: '4px 8px', minHeight: '28px', fontSize: '12px' }}
                        title={t('tools.contacts.callAction', 'Call {name}').replace('{name}', c.name)}
                      >
                        <Phone size={13} />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: '6px' }}
                      title={t('tools.contacts.removeAction', 'Remove contact')}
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
            {t('tools.contacts.doneBtn', 'Done')}
          </button>
        </div>
      </div>
    </div>
  );
}
