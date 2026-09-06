import React, { useState } from 'react';
import { Key, Lock, ArrowLeft, FileText, Check, AlertCircle, X, RotateCcw, ShieldCheck } from 'lucide-react';
import { PinService } from '../../domain/crypto/pin.service';

export default function SecuritySettingsModal({ onClose }) {
  const [config, setConfig] = useState(PinService.getPinConfig());
  const [isEditing, setIsEditing] = useState(false);

  const [masterPin, setMasterPin] = useState(config.masterPin);
  const [publicPin, setPublicPin] = useState(config.publicPin);
  const [duressPin, setDuressPin] = useState(config.duressPin);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanMaster = masterPin.trim();
    const cleanPublic = publicPin.trim();
    const cleanDuress = duressPin.trim();

    if (!cleanMaster || !cleanPublic || !cleanDuress) {
      setError('All 3 codes are required.');
      return;
    }

    if (!/^\d{3,8}$/.test(cleanMaster) || !/^\d{3,8}$/.test(cleanPublic) || !/^\d{3,8}$/.test(cleanDuress)) {
      setError('All codes must be numbers between 3 and 8 digits.');
      return;
    }

    if (cleanMaster === cleanPublic || cleanMaster === cleanDuress || cleanPublic === cleanDuress) {
      setError('Each code must be different so the calculator knows what to open.');
      return;
    }

    const updated = PinService.savePinConfig({
      masterPin: cleanMaster,
      publicPin: cleanPublic,
      duressPin: cleanDuress
    });

    setConfig(updated);
    setIsEditing(false);
    setSuccessMsg('Secret codes updated successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleReset = () => {
    if (window.confirm('Reset all codes back to defaults (9262=, 1470=, 2580=)?')) {
      const reset = PinService.resetToDefaults();
      setConfig(reset);
      setMasterPin(reset.masterPin);
      setPublicPin(reset.publicPin);
      setDuressPin(reset.duressPin);
      setIsEditing(false);
      setSuccessMsg('Codes reset to standard defaults!');
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.7)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'var(--bg-surface)',
        borderRadius: '24px',
        width: '100%',
        maxWidth: '500px',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: 'clamp(20px, 4vw, 28px)',
        boxShadow: 'var(--shadow-floating)',
        border: '1px solid var(--border-subtle)',
        position: 'relative'
      }}>
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            background: 'var(--bg-surface-variant)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--text-secondary)'
          }}
          aria-label="Close"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.01em' }}>
            Secret Calculator Codes
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.4 }}>
            Your secret codes to open safety tools or fake notes
          </p>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div style={{
            background: 'var(--google-green-surface)',
            border: '1px solid var(--google-green)',
            borderRadius: '10px',
            padding: '10px 14px',
            color: 'var(--google-green)',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '14px'
          }}>
            <Check size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div style={{
            background: 'var(--google-red-surface)',
            border: '1px solid var(--google-red)',
            borderRadius: '10px',
            padding: '10px 14px',
            color: 'var(--google-red)',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '14px'
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {!isEditing ? (
          /* View Mode */
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {/* Master PIN */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 30, height: 30, borderRadius: '8px', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Lock size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>Safety App & Help</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Opens emergency tools & saved proof</div>
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--google-blue)', background: 'var(--google-blue-surface)', padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(26, 115, 232, 0.3)' }}>
                  {config.masterPin}=
                </span>
              </div>

              {/* Public Return PIN */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 30, height: 30, borderRadius: '8px', background: 'var(--bg-surface-variant)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowLeft size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>Public Help Page</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Returns to public numbers & rights</div>
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-secondary)', background: 'var(--bg-surface-variant)', padding: '4px 10px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  {config.publicPin}=
                </span>
              </div>

              {/* Duress Decoy PIN */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 30, height: 30, borderRadius: '8px', background: 'var(--google-yellow-surface)', color: 'var(--google-yellow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>Fake Notes</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Shows grocery and recipe notes</div>
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--google-yellow)', background: 'var(--google-yellow-surface)', padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(251, 188, 4, 0.4)' }}>
                  {config.duressPin}=
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="btn btn-primary"
                style={{
                  flex: 1,
                  borderRadius: '12px',
                  padding: '11px',
                  fontSize: '13.5px',
                  fontWeight: 600
                }}
              >
                Change Secret Codes
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="btn btn-secondary"
                style={{
                  borderRadius: '12px',
                  padding: '11px 14px',
                  fontSize: '13px',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                title="Reset to 9262=, 1470=, 2580="
              >
                <RotateCcw size={15} />
                <span>Reset</span>
              </button>
            </div>
          </div>
        ) : (
          /* Edit Mode */
          <form onSubmit={handleSave}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--google-blue)', marginBottom: '4px' }}>
                  1. Code for Safety App
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  value={masterPin}
                  onChange={(e) => setMasterPin(e.target.value.replace(/\D/g, ''))}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid var(--google-blue)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '15px', fontWeight: 600, outline: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  2. Code to Return to Public Page
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  value={publicPin}
                  onChange={(e) => setPublicPin(e.target.value.replace(/\D/g, ''))}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '15px', fontWeight: 600, outline: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--google-yellow)', marginBottom: '4px' }}>
                  3. Code for Fake Notes
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  value={duressPin}
                  onChange={(e) => setDuressPin(e.target.value.replace(/\D/g, ''))}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '15px', fontWeight: 600, outline: 'none' }}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '13px', padding: '8px 14px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ borderRadius: '10px', padding: '8px 18px', fontSize: '13.5px', fontWeight: 600 }}
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
