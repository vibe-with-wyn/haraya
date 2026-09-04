import React from 'react';
import { ShieldCheck, Lock, EyeOff, Globe, LogOut, ArrowLeft } from 'lucide-react';
import HirayaIcon from '../common/HirayaIcon';

export default function DashboardHeader({ language, setLanguage, onLockSession, onExitToPublic }) {
  return (
    <header className="google-header" style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-primary)' }}>
      <div className="brand-wrapper" onClick={onExitToPublic}>
        <div className="brand-icon">
          <HirayaIcon size={24} />
        </div>
        <div>
          <span className="brand-title">Haraya</span>
          <span className="brand-badge" style={{ marginLeft: 8, background: 'var(--google-green-surface)', color: 'var(--google-green)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ShieldCheck size={12} />
            <span>Secured</span>
          </span>
        </div>
      </div>

      <div className="header-actions">
        {/* Dialect Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'var(--bg-surface-variant)', padding: '4px 10px', borderRadius: 'var(--radius-pill)' }}>
          <Globe size={14} color="var(--text-secondary)" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{ border: 'none', background: 'transparent', fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', outline: 'none', cursor: 'pointer' }}
            aria-label="Language Selector"
          >
            <option value="en">EN</option>
            <option value="tl">TL</option>
            <option value="ceb">CEB</option>
            <option value="ilo">ILO</option>
          </select>
        </div>

        {/* Lock Session & Camouflage Button */}
        <button
          className="btn btn-secondary"
          onClick={onLockSession}
          style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '36px' }}
          title="Lock and hide inside Calculator"
        >
          <Lock size={14} />
          <span>Lock App</span>
        </button>

        {/* Exit to Public Landing */}
        <button
          className="btn btn-secondary"
          onClick={onExitToPublic}
          style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '36px' }}
          title="Return to Public Website"
        >
          <ArrowLeft size={14} />
          <span>Public Page</span>
        </button>
      </div>
    </header>
  );
}
