import React, { useState } from 'react';
import { Key, Lock, Search, ShieldAlert, Check, X, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import { PinService } from '../../domain/crypto/pin.service';

export default function SetupModal({ onClose, onComplete }) {
  const currentConfig = PinService.getPinConfig();
  const [isCustomizing, setIsCustomizing] = useState(false);

  // Form State
  const [masterPin, setMasterPin] = useState(currentConfig.masterPin || '9262');
  const [lockoutCode, setLockoutCode] = useState(currentConfig.lockoutCode || '9999');
  const [error, setError] = useState('');

  // 1. Quick Start with Simple Defaults (9262, 9999)
  const handleQuickStart = () => {
    PinService.savePinConfig({
      masterPin: '9262',
      lockoutCode: '9999',
      lockoutDurationHours: 4
    });
    onComplete();
  };

  // 2. Save Custom Codes
  const handleSaveCustom = (e) => {
    e.preventDefault();
    setError('');

    const cleanMaster = masterPin.trim();
    const cleanLockout = lockoutCode.trim();

    if (!cleanMaster || !cleanLockout) {
      setError('Please provide both codes.');
      return;
    }

    if (cleanMaster.length < 3 || cleanLockout.length < 3) {
      setError('Codes must be at least 3 characters.');
      return;
    }

    if (cleanMaster === cleanLockout) {
      setError('The Unlock Code and Lockout Code must be different.');
      return;
    }

    PinService.savePinConfig({
      masterPin: cleanMaster,
      lockoutCode: cleanLockout,
      lockoutDurationHours: 4
    });

    onComplete();
  };

  return (
    <div className="haraya-modal-overlay" onClick={onClose}>
      <div
        className="haraya-modal-card"
        style={{ maxWidth: '510px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pinned Modal Header */}
        <div style={{ padding: '20px 22px 14px 22px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', borderBottom: '1px solid var(--border-divider)', background: 'var(--bg-surface)' }}>
          <div style={{ paddingRight: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <div style={{ width: 34, height: 34, borderRadius: '8px', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Key size={18} />
              </div>
              <h2 style={{ fontSize: '19px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                {isCustomizing ? 'Set Secret Codes' : 'Personal Notes Disguise'}
              </h2>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.4 }}>
              Haraya looks like a normal <strong>Quick Notes</strong> app. Type your secret code in the notes search bar to unlock.
            </p>
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'var(--bg-surface-variant)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              flexShrink: 0
            }}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Modal Body with Modern Inset Scrollbar */}
        <div className="haraya-modal-body" style={{ padding: '18px 22px 22px 22px' }}>
          {/* Quick Defaults Mode */}
        {!isCustomizing ? (
          <div>
            <div
              style={{
                background: 'var(--bg-surface-variant)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '16px',
                padding: '16px',
                marginBottom: '16px'
              }}
            >
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Standard Secret Codes:
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {/* Master PIN */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: 30, height: 30, borderRadius: '8px', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Search size={15} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>Unlock Haraya</div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Type in notes search to open dashboard</div>
                    </div>
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--google-blue)', background: 'var(--google-blue-surface)', padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(26, 115, 232, 0.3)' }}>
                    9262
                  </span>
                </div>

                {/* Emergency Fake Error Code */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: 30, height: 30, borderRadius: '8px', background: 'var(--google-yellow-surface)', color: 'var(--google-yellow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ShieldAlert size={15} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>Fake Error Mode</div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Shows a fake system error screen for 4 hours</div>
                    </div>
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--google-yellow)', background: 'var(--google-yellow-surface)', padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(176, 96, 0, 0.25)' }}>
                    9999
                  </span>
                </div>
              </div>
            </div>

            {/* Secret Gestures Cheat Sheet */}
            <div
              style={{
                background: 'var(--bg-surface-variant)',
                border: '1px solid var(--border-divider)',
                borderRadius: '16px',
                padding: '14px 16px',
                marginBottom: '20px',
                fontSize: '12.5px'
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={15} color="var(--google-blue)" />
                <span>Secret Ways to Go Back to Public Home:</span>
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <li>
                  <strong>In Quick Notes:</strong> Tap the <em>Quick Notes</em> logo <strong>3 times</strong>, or type <code style={{ color: 'var(--google-blue)' }}>home</code> / <code style={{ color: 'var(--google-blue)' }}>exit</code> in search.
                </li>
                <li>
                  <strong>On Fake Error Screen:</strong> Tap <code style={{ color: 'var(--text-primary)' }}>ERR_CODE: DB-423</code> <strong>5 times</strong> or tap the warning icon <strong>3 times</strong> to secretly restore.
                </li>
              </ul>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                onClick={handleQuickStart}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <span>Use Standard Codes (9262 / 9999)</span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => setIsCustomizing(true)}
                className="btn btn-secondary"
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontWeight: 500
                }}
              >
                Choose My Own Secret Codes
              </button>
            </div>
          </div>
        ) : (
          /* Custom PIN Mode */
          <form onSubmit={handleSaveCustom}>
            {error && (
              <div style={{ background: 'var(--google-red-surface)', border: '1px solid var(--google-red)', borderRadius: '10px', padding: '10px 14px', color: 'var(--google-red)', fontSize: '13px', marginBottom: '14px' }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--google-blue)', marginBottom: '4px' }}>
                  1. Secret Unlock Code (Opens Haraya):
                </label>
                <input
                  type="text"
                  className="haraya-form-input"
                  placeholder="e.g. 9262 or secret#code"
                  value={masterPin}
                  onChange={(e) => setMasterPin(e.target.value)}
                  required
                  autoFocus
                />
                <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', display: 'block', marginTop: 4 }}>
                  Typing this in the search bar unlocks Haraya. You can use numbers, words, or symbols.
                </span>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--google-yellow)', marginBottom: '4px' }}>
                  2. Code for Fake Error Screen:
                </label>
                <input
                  type="text"
                  className="haraya-form-input"
                  placeholder="e.g. 9999 or brick"
                  value={lockoutCode}
                  onChange={(e) => setLockoutCode(e.target.value)}
                  required
                />
                <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', display: 'block', marginTop: 4 }}>
                  If someone forces you to open the app, typing this code shows a fake system error screen.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setIsCustomizing(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '13px', padding: '8px 14px', cursor: 'pointer' }}
              >
                Back
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ borderRadius: '10px', padding: '8px 18px', fontSize: '13.5px', fontWeight: 600 }}
              >
                Save & Start
              </button>
            </div>
          </form>
        )}
        </div>
      </div>
    </div>
  );
}
