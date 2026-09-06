import React, { useState } from 'react';
import { Key, Lock, ArrowLeft, FileText, AlertCircle, X } from 'lucide-react';
import { PinService } from '../../domain/crypto/pin.service';

export default function SetupModal({ onClose, onComplete }) {
  const currentConfig = PinService.getPinConfig();
  const [isCustomizing, setIsCustomizing] = useState(false);

  // Form State (PINs only)
  const [masterPin, setMasterPin] = useState(currentConfig.masterPin || '9262');
  const [publicPin, setPublicPin] = useState(currentConfig.publicPin || '1470');
  const [duressPin, setDuressPin] = useState(currentConfig.duressPin || '2580');
  const [error, setError] = useState('');

  // 1. Quick Start with Simple Defaults (9262=, 1470=, 2580=)
  const handleQuickStart = () => {
    PinService.savePinConfig({
      masterPin: '9262',
      publicPin: '1470',
      duressPin: '2580'
    });
    onComplete();
  };

  // 2. Save Custom Codes
  const handleSaveCustom = (e) => {
    e.preventDefault();
    setError('');

    const cleanMaster = masterPin.trim();
    const cleanPublic = publicPin.trim();
    const cleanDuress = duressPin.trim();

    if (!cleanMaster || !cleanPublic || !cleanDuress) {
      setError('Please provide all 3 codes.');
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

    PinService.savePinConfig({
      masterPin: cleanMaster,
      publicPin: cleanPublic,
      duressPin: cleanDuress
    });

    onComplete();
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.72)',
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
        maxHeight: '92vh',
        overflowY: 'auto',
        padding: 'clamp(20px, 4vw, 30px)',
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

        {/* Top Header */}
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#111827', margin: 0, letterSpacing: '-0.01em' }}>
            {isCustomizing ? 'Choose Your Own Codes' : 'Secret Calculator Codes'}
          </h2>
          <p style={{ fontSize: '13.5px', color: '#6b7280', margin: '4px 0 0 0', lineHeight: 1.4 }}>
            Type these numbers followed by <strong>=</strong> on the calculator.
          </p>
        </div>

        {/* Quick Defaults Mode (Default View) */}
        {!isCustomizing ? (
          <div>
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '16px',
              marginBottom: '20px'
            }}>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
                READY-TO-USE CODES:
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {/* Master PIN */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#ffffff', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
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
                    9262=
                  </span>
                </div>

                {/* Public Return PIN */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#ffffff', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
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
                    1470=
                  </span>
                </div>

                {/* Duress Decoy PIN */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#ffffff', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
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
                    2580=
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons (Icon-free) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                onClick={handleQuickStart}
                style={{
                  backgroundColor: '#1d4ed8',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '14px',
                  padding: '13px 20px',
                  fontSize: '14.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'center',
                  boxShadow: '0 2px 8px rgba(29, 78, 216, 0.25)'
                }}
              >
                Quick Start with Default Codes (9262=)
              </button>

              <button
                type="button"
                onClick={() => setIsCustomizing(true)}
                style={{
                  backgroundColor: '#ffffff',
                  color: '#374151',
                  border: '1px solid #d1d5db',
                  borderRadius: '14px',
                  padding: '11px 20px',
                  fontSize: '13.5px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                Customize My Own Codes
              </button>
            </div>
          </div>
        ) : (
          /* Custom Code Configuration Form */
          <form onSubmit={handleSaveCustom}>
            {error && (
              <div style={{
                background: '#fef2f2',
                border: '1px solid #fee2e2',
                borderRadius: '12px',
                padding: '10px 14px',
                color: '#b91c1c',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '16px'
              }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              {/* Master PIN */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#0284c7', marginBottom: '4px' }}>
                  1. Code for Safety App
                </label>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 6px 0' }}>
                  Type this number followed by <strong>=</strong> on the calculator to open your safety tools.
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  value={masterPin}
                  onChange={(e) => setMasterPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 9262"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1.5px solid #0284c7',
                    fontSize: '16px',
                    fontWeight: 600,
                    outline: 'none',
                    letterSpacing: '2px'
                  }}
                  required
                />
              </div>

              {/* Public Return PIN */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  2. Code to Go Back to Public Page
                </label>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 6px 0' }}>
                  Type this number followed by <strong>=</strong> to return to the public website.
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  value={publicPin}
                  onChange={(e) => setPublicPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 1470"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #d1d5db',
                    fontSize: '16px',
                    fontWeight: 600,
                    outline: 'none',
                    letterSpacing: '2px'
                  }}
                  required
                />
              </div>

              {/* Duress Decoy PIN */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#d97706', marginBottom: '4px' }}>
                  3. Code to Show Fake Notes
                </label>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 6px 0' }}>
                  Type this number if someone forces you to unlock your phone. It shows innocent grocery notes.
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  value={duressPin}
                  onChange={(e) => setDuressPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 2580"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #d1d5db',
                    fontSize: '16px',
                    fontWeight: 600,
                    outline: 'none',
                    letterSpacing: '2px'
                  }}
                  required
                />
              </div>
            </div>

            {/* Form Actions (Icon-free buttons) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setIsCustomizing(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#6b7280',
                  fontSize: '13.5px',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                Back to Defaults
              </button>

              <button
                type="submit"
                style={{
                  backgroundColor: '#1d4ed8',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '11px 22px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Save My Codes
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
