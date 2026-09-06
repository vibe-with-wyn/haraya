import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Share2, AlertTriangle, Check, Copy, ShieldAlert, RotateCw, UserPlus, Send, ExternalLink, ShieldCheck, ArrowLeft } from 'lucide-react';
import { PHILIPPINE_HOTLINES } from '../../data/philippineData';

const SITUATION_TEMPLATES = [
  {
    id: 'danger',
    label: '🚨 Immediate Danger',
    text: 'EMERGENCY! I am in danger right now. Please send help or call PNP / 911 immediately. My live GPS location:'
  },
  {
    id: 'stalked',
    label: '👁️ Being Followed / Stalked',
    text: 'URGENT: Someone is following/stalking me. Please stay on standby or call me. My live GPS location:'
  },
  {
    id: 'pickup',
    label: '🚗 Need Safe Pick-up / Ride',
    text: 'URGENT: I need to leave safely now. Please pick me up as soon as possible. My live GPS location:'
  }
];

export default function SosModal({ onClose }) {
  const [location, setLocation] = useState(null);
  const [locating, setLocating] = useState(true);
  const [locError, setLocError] = useState('');
  const [copied, setCopied] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('danger');

  // Trusted Contact Configuration
  const [trustedContact, setTrustedContact] = useState(() => {
    try {
      const saved = localStorage.getItem('haraya_trusted_contact');
      return saved ? JSON.parse(saved) : { name: '', phone: '' };
    } catch (e) {
      return { name: '', phone: '' };
    }
  });
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [contactNameInput, setContactNameInput] = useState(trustedContact.name || '');
  const [contactPhoneInput, setContactPhoneInput] = useState(trustedContact.phone || '');

  const fetchLocation = () => {
    setLocating(true);
    setLocError('');
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy),
            timestamp: new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          });
          setLocating(false);
        },
        (err) => {
          console.error(err);
          setLocError('Could not retrieve exact GPS. Please enable location permissions.');
          setLocating(false);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    } else {
      setLocError('Geolocation is not supported by your browser.');
      setLocating(false);
    }
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  const handleSaveContact = (e) => {
    e.preventDefault();
    const updated = {
      name: contactNameInput.trim() || 'Trusted Contact',
      phone: contactPhoneInput.trim().replace(/\s+/g, '')
    };
    setTrustedContact(updated);
    try {
      localStorage.setItem('haraya_trusted_contact', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    setIsEditingContact(false);
  };

  const mapsUrl = location ? `https://maps.google.com/?q=${location.lat},${location.lng}` : '';
  const currentTemplate = SITUATION_TEMPLATES.find(t => t.id === selectedTemplate) || SITUATION_TEMPLATES[0];
  const emergencyMessage = `${currentTemplate.text} ${mapsUrl || '[Location acquiring...]'}`;

  const cleanPhone = trustedContact.phone ? trustedContact.phone.replace(/[^0-9+]/g, '') : '';
  const smsUrl = cleanPhone
    ? `sms:${cleanPhone}?body=${encodeURIComponent(emergencyMessage)}`
    : `sms:?body=${encodeURIComponent(emergencyMessage)}`;

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(emergencyMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'EMERGENCY SOS ALERT',
          text: emergencyMessage
        });
      } catch (e) {
        console.error(e);
      }
    } else {
      handleCopyMessage();
    }
  };

  return (
    <div style={{ maxWidth: '680px', margin: '20px auto', padding: 'clamp(16px, 4vw, 28px)', background: 'var(--bg-primary)', borderRadius: 'var(--radius-lg)', border: '2px solid var(--google-red)', boxShadow: 'var(--shadow-lg)' }}>
      {/* Top Back / Close button */}
      {onClose && (
        <button
          onClick={onClose}
          className="btn btn-secondary"
          style={{ marginBottom: 16, padding: '6px 14px', fontSize: '13px' }}
        >
          <ArrowLeft size={15} />
          <span>Back to Dashboard</span>
        </button>
      )}

      {/* Alert Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--google-red-surface)', color: 'var(--google-red)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <ShieldAlert size={26} />
          </div>
          <div>
            <h2 style={{ fontSize: '21px', fontWeight: 700, color: 'var(--google-red)', margin: 0 }}>
              One-Tap Emergency SOS
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
              Send your exact live map coordinates quietly without drawing attention
            </p>
          </div>
        </div>
      </div>

      {/* Situation Template Selector */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
          SELECT SITUATION MESSAGE:
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {SITUATION_TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTemplate(t.id)}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-pill)',
                border: selectedTemplate === t.id ? '1.5px solid var(--google-red)' : '1px solid var(--border-subtle)',
                background: selectedTemplate === t.id ? 'var(--google-red-surface)' : 'var(--bg-surface)',
                color: selectedTemplate === t.id ? 'var(--google-red)' : 'var(--text-primary)',
                fontSize: '13px',
                fontWeight: selectedTemplate === t.id ? 600 : 500,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* GPS Location Status Box */}
      <div style={{ background: 'var(--bg-surface-variant)', border: '1px solid var(--border-subtle)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={18} color="var(--google-blue)" />
            <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>Your Live Map Coordinates:</strong>
          </div>
          <button
            onClick={fetchLocation}
            disabled={locating}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--google-blue)',
              fontSize: '12.5px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer'
            }}
          >
            <RotateCw size={13} className={locating ? 'spin' : ''} />
            <span>{locating ? 'Updating...' : 'Refresh GPS'}</span>
          </button>
        </div>

        {locating ? (
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', padding: '6px 0' }}>
            Acquiring high-accuracy satellite location...
          </div>
        ) : location ? (
          <div>
            <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'monospace', letterSpacing: '0.5px' }}>
              Lat: {location.lat.toFixed(5)}, Lng: {location.lng.toFixed(5)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4, flexWrap: 'wrap', fontSize: '12px' }}>
              <span style={{ color: 'var(--google-green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Check size={14} /> Accurate to ±{location.accuracy}m
              </span>
              <span style={{ color: 'var(--text-tertiary)' }}>Updated: {location.timestamp}</span>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--google-blue)', textDecoration: 'none', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 3 }}
              >
                <span>View Google Maps</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '13px', color: 'var(--google-red)' }}>
            <AlertTriangle size={15} />
            <span>{locError || 'Location unavailable. Turn on device location in phone settings.'}</span>
          </div>
        )}
      </div>

      {/* Trusted Contact Box */}
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '14px 16px', marginBottom: 20 }}>
        {!isEditingContact ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                Primary Emergency Contact
              </div>
              <div style={{ fontSize: '14.5px', fontWeight: 600, color: 'var(--text-primary)', marginTop: 2 }}>
                {trustedContact.name ? `${trustedContact.name} (${trustedContact.phone})` : 'No trusted contact set yet (sends to SMS picker)'}
              </div>
            </div>
            <button
              onClick={() => setIsEditingContact(true)}
              className="btn btn-secondary"
              style={{ padding: '6px 14px', fontSize: '12.5px', minHeight: '34px' }}
            >
              <UserPlus size={14} />
              <span>{trustedContact.name ? 'Change Number' : 'Add Contact'}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSaveContact} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
              Set Your Trusted Contact (Sister, Friend, or Lawyer):
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <input
                type="text"
                className="google-search-input"
                style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '8px 12px', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '13.5px' }}
                placeholder="Contact Name (e.g. Sister / Ate Sarah)"
                value={contactNameInput}
                onChange={(e) => setContactNameInput(e.target.value)}
                required
              />
              <input
                type="tel"
                className="google-search-input"
                style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '8px 12px', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '13.5px' }}
                placeholder="Phone Number (e.g. 09171234567)"
                value={contactPhoneInput}
                onChange={(e) => setContactPhoneInput(e.target.value)}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                onClick={() => setIsEditingContact(false)}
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
      </div>

      {/* Main Dispatch Action Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
        <a
          href={smsUrl}
          className="btn"
          style={{
            width: '100%',
            background: 'var(--google-red)',
            color: '#ffffff',
            fontSize: '15.5px',
            fontWeight: 700,
            padding: '14px 20px',
            boxShadow: '0 4px 14px rgba(217, 48, 37, 0.35)',
            textDecoration: 'none'
          }}
        >
          <Send size={18} />
          <span>Send Emergency SMS to {trustedContact.name || 'Emergency Contact'}</span>
        </a>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" onClick={handleNativeShare} style={{ flex: 1 }}>
            <Share2 size={16} />
            <span>Share to Viber / Messenger</span>
          </button>
          <button className="btn btn-secondary" onClick={handleCopyMessage} style={{ flex: 1 }}>
            {copied ? <Check size={16} color="var(--google-green)" /> : <Copy size={16} />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy SOS Message'}</span>
          </button>
        </div>
      </div>

      {/* Direct Philippine Emergency Dials */}
      <div>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 10 }}>
          Instant Emergency Call (Tap to Dial)
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
          {PHILIPPINE_HOTLINES.slice(0, 4).map((h) => (
            <a
              key={h.id}
              href={`tel:${h.phone.replace(/[^0-9]/g, '')}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
                textDecoration: 'none',
                color: 'inherit',
                background: 'var(--bg-surface)'
              }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{h.name}</div>
                <div style={{ fontSize: '14.5px', fontWeight: 700, color: h.color }}>{h.phone}</div>
              </div>
              <Phone size={17} color={h.color} />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
