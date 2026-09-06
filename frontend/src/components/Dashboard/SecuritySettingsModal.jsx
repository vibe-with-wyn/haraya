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
        backgroundColor: '#ffffff',
        borderRadius: '24px',
        width: '100%',
        maxWidth: '500px',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: 'clamp(20px, 4vw, 28px)',
        boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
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
            background: '#f3f4f6',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#6b7280'
          }}
          aria-label="Close"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#111827', margin: 0, letterSpacing: '-0.01em' }}>
            Secret Calculator Codes
          </h2>
          <p style={{ fontSize: '13px', color: '#6b7280', margin: '4px 0 0 0', lineHeight: 1.4 }}>
            Your secret codes to open safety tools or fake notes
          </p>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div style={{
            background: '#ecfdf5',
            border: '1px solid #d1fae5',
            borderRadius: '10px',
            padding: '10px 14px',
            color: '#047857',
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
            background: '#fef2f2',
            border: '1px solid #fee2e2',
            borderRadius: '10px',
            padding: '10px 14px',
            color: '#b91c1c',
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
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 30, height: 30, borderRadius: '8px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Lock size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#0f172a' }}>Safety App & Help</div>
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>Opens emergency tools & saved proof</div>
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#0284c7', background: '#f0f9ff', padding: '4px 10px', borderRadius: '8px', border: '1px solid #bae6fd' }}>
                  {config.masterPin}=
                </span>
              </div>

              {/* Public Return PIN */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 30, height: 30, borderRadius: '8px', background: '#f1f5f9', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowLeft size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#0f172a' }}>Public Help Page</div>
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>Returns to public numbers & rights</div>
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#475569', background: '#f8fafc', padding: '4px 10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  {config.publicPin}=
                </span>
              </div>

              {/* Duress Decoy PIN */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 30, height: 30, borderRadius: '8px', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#0f172a' }}>Fake Notes</div>
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>Shows grocery and recipe notes</div>
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#d97706', background: '#fffbeb', padding: '4px 10px', borderRadius: '8px', border: '1px solid #fde68a' }}>
                  {config.duressPin}=
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                style={{
                  flex: 1,
                  backgroundColor: '#1d4ed8',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '11px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Change Secret Codes
              </button>

              <button
                type="button"
                onClick={handleReset}
                style={{
                  backgroundColor: '#f1f5f9',
                  color: '#475569',
                  border: '1px solid #cbd5e1',
                  borderRadius: '12px',
                  padding: '11px 14px',
                  fontSize: '13px',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer'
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
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#0284c7', marginBottom: '4px' }}>
                  1. Code for Safety App
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  value={masterPin}
                  onChange={(e) => setMasterPin(e.target.value.replace(/\D/g, ''))}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #0284c7', fontSize: '15px', fontWeight: 600, outline: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  2. Code to Return to Public Page
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  value={publicPin}
                  onChange={(e) => setPublicPin(e.target.value.replace(/\D/g, ''))}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '15px', fontWeight: 600, outline: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#d97706', marginBottom: '4px' }}>
                  3. Code for Fake Notes
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  value={duressPin}
                  onChange={(e) => setDuressPin(e.target.value.replace(/\D/g, ''))}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '15px', fontWeight: 600, outline: 'none' }}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{ background: 'transparent', border: 'none', color: '#6b7280', fontSize: '13px', padding: '8px 14px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{ backgroundColor: '#1d4ed8', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '8px 18px', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}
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
