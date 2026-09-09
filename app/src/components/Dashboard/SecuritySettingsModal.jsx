import React, { useState } from 'react';
import { Key, Lock, ArrowLeft, Check, AlertCircle, X, RotateCcw, ShieldAlert, Clock, Search, ShieldCheck } from 'lucide-react';
import { PinService } from '../../domain/crypto/pin.service';
import CustomSelect from '../common/CustomSelect';

const DURATION_OPTIONS = [
  { value: 1, label: '1 Hour Lockout', subLabel: 'Quick temporary cooldown' },
  { value: 4, label: '4 Hours Lockout (Recommended)', subLabel: 'Standard safety maintenance window' },
  { value: 12, label: '12 Hours Lockout', subLabel: 'Half-day protection window' },
  { value: 24, label: '24 Hours Lockout', subLabel: 'Full-day maximum protection' }
];

export default function SecuritySettingsModal({ onClose }) {
  const [config, setConfig] = useState(PinService.getPinConfig());
  const [isEditing, setIsEditing] = useState(false);

  const [masterPin, setMasterPin] = useState(config.masterPin);
  const [lockoutCode, setLockoutCode] = useState(config.lockoutCode || '9999');
  const [lockoutDuration, setLockoutDuration] = useState(config.lockoutDurationHours || 4);

  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanMaster = masterPin.trim();
    const cleanLockout = lockoutCode.trim();

    if (!cleanMaster || !cleanLockout) {
      setError('Both codes are required.');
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

    const updated = PinService.savePinConfig({
      masterPin: cleanMaster,
      lockoutCode: cleanLockout,
      lockoutDurationHours: Number(lockoutDuration)
    });

    setConfig(updated);
    setIsEditing(false);
    setSuccessMsg('Security codes updated successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleReset = () => {
    if (window.confirm('Reset security codes back to defaults (Unlock: 9262, Lockout: 9999)?')) {
      const reset = PinService.resetToDefaults();
      setConfig(reset);
      setMasterPin(reset.masterPin);
      setLockoutCode(reset.lockoutCode);
      setLockoutDuration(reset.lockoutDurationHours);
      setIsEditing(false);
      setSuccessMsg('Security codes reset to defaults!');
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  return (
    <div className="haraya-modal-overlay" onClick={onClose}>
      <div
        className="haraya-modal-card"
        style={{ maxWidth: '520px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pinned Header */}
        <div style={{ padding: '20px 22px 14px 22px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', borderBottom: '1px solid var(--border-divider)', background: 'var(--bg-surface)' }}>
          <div style={{ paddingRight: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <div style={{ width: 34, height: 34, borderRadius: '8px', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Key size={18} />
              </div>
              <h2 style={{ fontSize: '19px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                Camouflage Security Settings
              </h2>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.4 }}>
              Codes entered into the <strong>Quick Notes</strong> search bar to unlock Haraya or trigger emergency lockout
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

        {/* Scrollable Modal Body */}
        <div className="haraya-modal-body" style={{ padding: '18px 22px 22px 22px' }}>

        {/* Success Alert */}
        {successMsg && (
          <div
            style={{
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
            }}
          >
            <Check size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div
            style={{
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
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {!isEditing ? (
          /* View Mode */
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {/* Unlock Secret Code */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Search size={16} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>Unlock Secret Code</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Type in Notes search to open Haraya</div>
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--google-blue)', background: 'var(--google-blue-surface)', padding: '4px 12px', borderRadius: '8px', border: '1px solid rgba(26, 115, 232, 0.3)' }}>
                  {config.masterPin}
                </span>
              </div>

              {/* Fake Error Code */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'var(--google-yellow-surface)', color: 'var(--google-yellow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldAlert size={16} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>Fake Error Mode Code</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Shows a fake system error screen for {config.lockoutDurationHours || 4} hours</div>
                  </div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--google-yellow)', background: 'var(--google-yellow-surface)', padding: '4px 12px', borderRadius: '8px', border: '1px solid rgba(176, 96, 0, 0.25)' }}>
                  {config.lockoutCode || '9999'}
                </span>
              </div>

              {/* Lockout Duration */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'var(--bg-surface-variant)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Clock size={16} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>Lockout Window Duration</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Time the app displays the error screen</div>
                  </div>
                </div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {config.lockoutDurationHours || 4} Hours
                </span>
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
                title="Reset to standard defaults"
              >
                <RotateCcw size={15} />
                <span>Reset</span>
              </button>
            </div>
          </div>
        ) : (
          /* Edit Mode */
          <form onSubmit={handleSave}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--google-blue)', marginBottom: '4px' }}>
                  1. Secret Unlock Search Code:
                </label>
                <input
                  type="text"
                  className="haraya-form-input"
                  placeholder="e.g. 9262 or mysecret"
                  value={masterPin}
                  onChange={(e) => setMasterPin(e.target.value)}
                  required
                />
                <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', display: 'block', marginTop: 4 }}>
                  Typing this in the Notes search bar unlocks Haraya.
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

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>
                  3. Lockout Duration:
                </label>
                <CustomSelect
                  options={DURATION_OPTIONS}
                  value={Number(lockoutDuration)}
                  onChange={setLockoutDuration}
                  headerTitle="Select Lockout Duration"
                  fullWidth
                  variant="form"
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
    </div>
  );
}
