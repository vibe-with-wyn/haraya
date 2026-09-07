import React, { useState, useEffect } from 'react';
import { AlertTriangle, RotateCw, Shield, Clock, Server, CheckCircle2 } from 'lucide-react';
import { PinService } from '../../domain/crypto/pin.service';

export default function LockoutScreen({ onUnlockAllowed, onMasterBypass, onExitToLanding }) {
  const [remainingMs, setRemainingMs] = useState(() => {
    const until = PinService.getLockoutUntil();
    return Math.max(0, until - Date.now());
  });

  const [bypassClicks, setBypassClicks] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const until = PinService.getLockoutUntil();
      const diff = Math.max(0, until - Date.now());
      setRemainingMs(diff);

      if (diff <= 0) {
        PinService.clearLockout();
        if (onUnlockAllowed) onUnlockAllowed();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [onUnlockAllowed]);

  // Format countdown into Hours, Minutes, Seconds
  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  // Secret bypass: 5 taps on error code / 3 taps on icon or diagnostic row
  const handleSecretBypass = (threshold = 5) => {
    const next = bypassClicks + 1;
    setBypassClicks(next);
    if (next >= threshold) {
      PinService.clearLockout();
      if (onExitToLanding) {
        onExitToLanding();
      } else if (onMasterBypass) {
        onMasterBypass();
      }
      setBypassClicks(0);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        background: 'var(--bg-surface-variant)',
        color: 'var(--text-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        fontFamily: 'var(--font-family)'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          background: 'var(--bg-primary)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          padding: 'clamp(20px, 5vw, 32px)',
          boxShadow: 'var(--shadow-md)',
          textAlign: 'center'
        }}
      >
        {/* Technical Icon */}
        <div
          onClick={() => handleSecretBypass(3)}
          style={{
            width: 56,
            height: 56,
            borderRadius: '16px',
            background: 'var(--google-yellow-surface)',
            color: 'var(--google-yellow)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 18px auto',
            cursor: 'pointer',
            userSelect: 'none'
          }}
        >
          <AlertTriangle size={28} />
        </div>

        {/* System Error Title */}
        <h2 style={{ fontSize: '19px', fontWeight: 700, margin: '0 0 6px 0', color: 'var(--text-primary)' }}>
          Database Verification in Progress
        </h2>

        <div
          onClick={() => handleSecretBypass(5)}
          style={{
            display: 'inline-block',
            fontSize: '12px',
            fontFamily: 'monospace',
            color: 'var(--text-tertiary)',
            background: 'var(--bg-surface-variant)',
            padding: '2px 8px',
            borderRadius: '4px',
            marginBottom: 16,
            cursor: 'pointer',
            userSelect: 'none'
          }}
          title="System Diagnostic Tag"
        >
          ERR_CODE: DB-423 (WRITE_LOCK_ACTIVE)
        </div>

        <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: '0 0 20px 0' }}>
          Local notes storage is temporarily locked while encrypted storage partitions complete data consistency validation and security indexing.
        </p>

        {/* Live Countdown Card */}
        <div
          style={{
            background: 'var(--bg-surface-variant)',
            border: '1px solid var(--border-divider)',
            borderRadius: 'var(--radius-sm)',
            padding: '16px',
            marginBottom: 20
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
            <Clock size={14} />
            <span>Next Automatic Sync Window:</span>
          </div>

          <div
            style={{
              fontSize: '24px',
              fontWeight: 700,
              fontFamily: 'monospace',
              letterSpacing: '1px',
              color: 'var(--google-yellow)'
            }}
          >
            {hours > 0 ? `${hours}h ` : ''}
            {minutes.toString().padStart(2, '0')}m {seconds.toString().padStart(2, '0')}s
          </div>

          <div style={{ fontSize: '11.5px', color: 'var(--text-tertiary)', marginTop: 6 }}>
            Lockout status is enforced across browser restarts.
          </div>
        </div>

        {/* Technical Diagnostics */}
        <div
          style={{
            textAlign: 'left',
            fontSize: '12px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-divider)',
            borderRadius: 'var(--radius-sm)',
            padding: '12px 14px',
            marginBottom: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 6
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Storage Partition:</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Encrypted (AES-GCM)</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Protocol State:</span>
            <span style={{ fontWeight: 600, color: 'var(--google-yellow)' }}>Read-Only Quarantine</span>
          </div>
          <div
            onClick={() => handleSecretBypass(3)}
            style={{ display: 'flex', justifyContent: 'space-between', cursor: 'pointer', userSelect: 'none' }}
          >
            <span style={{ color: 'var(--text-secondary)' }}>Client Node:</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Sandbox_Offline_v1.0</span>
          </div>
        </div>

        {/* Refresh Status Button */}
        <button
          onClick={() => window.location.reload()}
          className="btn btn-secondary"
          style={{ width: '100%', padding: '10px 16px', fontSize: '13px' }}
        >
          <RotateCw size={14} />
          <span>Check System Status</span>
        </button>
      </div>
    </div>
  );
}
