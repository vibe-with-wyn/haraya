import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Share2, AlertTriangle, Check, Copy, ShieldAlert } from 'lucide-react';
import { PHILIPPINE_HOTLINES } from '../../data/philippineData';

export default function SosModal({ onClose }) {
  const [location, setLocation] = useState(null);
  const [locating, setLocating] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy)
          });
          setLocating(false);
        },
        (err) => {
          console.error(err);
          setLocating(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setLocating(false);
    }
  }, []);

  const mapsUrl = location ? `https://maps.google.com/?q=${location.lat},${location.lng}` : '';
  const emergencyMessage = `EMERGENCY! I need immediate help. I am in danger. My current GPS location is: ${mapsUrl || '[Location pending]'}. Please send assistance or contact PNP WCPC / 911.`;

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

  const smsUrl = `sms:?body=${encodeURIComponent(emergencyMessage)}`;

  return (
    <div style={{ maxWidth: '600px', margin: '20px auto', padding: '24px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-lg)', border: '2px solid var(--google-red)', boxShadow: 'var(--shadow-lg)' }}>
      {/* Alert Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--google-red-surface)', color: 'var(--google-red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlert size={26} />
          </div>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--google-red)', margin: 0 }}>Emergency SOS</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>Send your location quietly if you need help</p>
          </div>
        </div>
      </div>

      {/* GPS Location Status */}
      <div style={{ background: 'var(--bg-surface-variant)', padding: '14px', borderRadius: 'var(--radius-md)', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <MapPin size={18} color="var(--google-blue)" />
          <strong style={{ fontSize: '14px' }}>Your Current Location:</strong>
        </div>
        {locating ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '13px', color: 'var(--text-secondary)' }}>
            <Compass size={14} color="var(--google-blue)" />
            <span>Finding your map location...</span>
          </div>
        ) : location ? (
          <div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
              Lat: {location.lat.toFixed(5)}, Lng: {location.lng.toFixed(5)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '12px', color: 'var(--google-green)', marginTop: 2 }}>
              <Check size={14} />
              <span>Accurate to ±{location.accuracy} meters</span>
            </div>
            <a href={mapsUrl} target="_blank" rel="noreferrer" style={{ fontSize: '12.5px', color: 'var(--google-blue)', display: 'inline-block', marginTop: 6 }}>
              Open in Google Maps &rarr;
            </a>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '13px', color: 'var(--google-red)' }}>
            <AlertTriangle size={14} />
            <span>Location not found. Please allow location access on your browser.</span>
          </div>
        )}
      </div>

      {/* One-Tap Action Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
        <a href={smsUrl} className="btn btn-danger" style={{ width: '100%', fontSize: '15px', fontWeight: 600 }}>
          <Phone size={18} />
          <span>Send Emergency Text Message with Location</span>
        </a>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" onClick={handleNativeShare} style={{ flex: 1 }}>
            <Share2 size={16} />
            <span>Share to Viber / Messenger</span>
          </button>
          <button className="btn btn-secondary" onClick={handleCopyMessage} style={{ flex: 1 }}>
            {copied ? <Check size={16} color="var(--google-green)" /> : <Copy size={16} />}
            <span>{copied ? 'Copied' : 'Copy Message'}</span>
          </button>
        </div>
      </div>

      {/* Direct Emergency Call List */}
      <div>
        <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: 10 }}>Emergency Hotlines (Tap to Call)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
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
                border: '1px solid var(--border-divider)',
                textDecoration: 'none',
                color: 'inherit',
                background: 'var(--bg-surface)'
              }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600 }}>{h.name}</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: h.color }}>{h.phone}</div>
              </div>
              <Phone size={18} color={h.color} />
            </a>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 20, textAlign: 'center' }}>
        <button className="btn btn-secondary" onClick={onClose} style={{ padding: '8px 24px' }}>
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
