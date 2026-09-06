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
        backgroundColor: 'var(--bg-surface)',
        borderRadius: '24px',
        width: '100%',
        maxWidth: '500px',
        maxHeight: '92vh',
        overflowY: 'auto',
        padding: 'clamp(20px, 4vw, 30px)',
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

        {/* Top Header */}
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.01em' }}>
            {isCustomizing ? 'Choose Your Own Codes' : 'Secret Calculator Codes'}
          </h2>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.4 }}>
            Type these numbers followed by <strong>=</strong> on the calculator.
          </p>
        </div>

        {/* Quick Defaults Mode (Default View) */}
        {!isCustomizing ? (
          <div>
            <div style={{
              background: 'var(--bg-surface-variant)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '16px',
              marginBottom: '20px'
            }}>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px' }}>
                READY-TO-USE CODES:
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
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
                    9262=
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
                    1470=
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
                className="btn btn-primary"
                style={{
                  width: '100%',
                  borderRadius: '14px',
                  padding: '13px 20px',
                  fontSize: '14.5px',
                  fontWeight: 600
                }}
              >
                Quick Start with Default Codes (9262=)
              </button>

              <button
                type="button"
                onClick={() => setIsCustomizing(true)}
                className="btn btn-secondary"
                style={{
                  width: '100%',
                  borderRadius: '14px',
                  padding: '11px 20px',
                  fontSize: '13.5px',
                  fontWeight: 500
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
                background: 'var(--google-red-surface)',
                border: '1px solid var(--google-red)',
                borderRadius: '12px',
                padding: '10px 14px',
                color: 'var(--google-red)',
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
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--google-blue)', marginBottom: '4px' }}>
                  1. Code for Safety App
                </label>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 6px 0' }}>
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
                    border: '1.5px solid var(--google-blue)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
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
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  2. Code to Go Back to Public Page
                </label>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 6px 0' }}>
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
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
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
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--google-yellow)', marginBottom: '4px' }}>
                  3. Code to Show Fake Notes
                </label>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 6px 0' }}>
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
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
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
                  color: 'var(--text-secondary)',
                  fontSize: '13.5px',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                Back to Defaults
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                style={{
                  borderRadius: '12px',
                  padding: '11px 22px',
                  fontSize: '14px',
                  fontWeight: 600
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
