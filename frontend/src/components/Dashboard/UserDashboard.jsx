import React from 'react';
import { ShieldAlert, Lock, Compass, PhoneCall, CheckSquare, ShieldCheck, Clock, Plus, ArrowUpRight } from 'lucide-react';

export default function UserDashboard({ onNavigate }) {
  return (
    <div style={{ padding: '20px 16px 80px 16px', maxWidth: '840px', margin: '0 auto' }}>
      {/* Top Security Status Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--google-blue-surface)', padding: '12px 16px', borderRadius: 'var(--radius-md)', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={20} color="var(--google-blue)" />
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--google-blue)' }}>
              Private Session Active
            </div>
            <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              Saved only inside your phone • Locks when you leave
            </div>
          </div>
        </div>
        <span className="brand-badge" style={{ background: 'transparent', border: '1px solid rgba(26, 115, 232, 0.3)', color: 'var(--google-blue)' }}>
          Works Offline
        </span>
      </div>

      {/* Emergency SOS Banner Card */}
      <div
        onClick={() => onNavigate('sos')}
        style={{
          background: 'linear-gradient(135deg, #d93025, #b31412)',
          color: '#ffffff',
          borderRadius: 'var(--radius-md)',
          padding: '20px',
          marginBottom: 20,
          cursor: 'pointer',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlert size={28} color="#ffffff" />
          </div>
          <div>
            <div style={{ fontSize: '18px', fontWeight: 700 }}>One-Tap Emergency SOS</div>
            <div style={{ fontSize: '13px', opacity: 0.9 }}>
              Send your live map location quietly via text message
            </div>
          </div>
        </div>
        <ArrowUpRight size={22} color="#ffffff" />
      </div>

      {/* Quick Dashboard Grid */}
      <h2 style={{ fontSize: '17px', fontWeight: 600, marginBottom: 12, color: 'var(--text-primary)' }}>
        Your Safety Tools
      </h2>

      <div className="card-grid" style={{ marginTop: 0 }}>
        {/* Evidence Vault Widget */}
        <div className="clean-card" onClick={() => onNavigate('evidence')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div className="card-icon-wrapper" style={{ backgroundColor: 'var(--google-blue-surface)', color: 'var(--google-blue)', marginBottom: 0 }}>
              <Lock size={22} />
            </div>
            <span className="brand-badge" style={{ background: 'transparent', border: '1px solid #dadce0', color: 'var(--text-secondary)' }}>Saved Files</span>
          </div>
          <div className="card-title">Private Evidence Locker</div>
          <p className="card-desc">
            Keep screenshots, photos, and voice notes safe on your phone with recorded dates and times.
          </p>
          <div style={{ fontSize: '12.5px', color: 'var(--google-blue)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>Open Locker &rarr;</span>
          </div>
        </div>

        {/* AI & Legal Triage Widget */}
        <div className="clean-card" onClick={() => onNavigate('triage')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div className="card-icon-wrapper" style={{ backgroundColor: 'var(--google-green-surface)', color: 'var(--google-green)', marginBottom: 0 }}>
              <Compass size={22} />
            </div>
            <span className="brand-badge" style={{ background: 'transparent', border: '1px solid #ceead6', color: 'var(--google-green)' }}>
              Legal Help
            </span>
          </div>
          <div className="card-title">Safety Guide & Legal Rights</div>
          <p className="card-desc">
            Step-by-step advice under Philippine law if someone is threatening to leak photos or hurting you.
          </p>
          <div style={{ fontSize: '12.5px', color: 'var(--google-green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>Start Guide &rarr;</span>
          </div>
        </div>

        {/* Philippine Hotlines Widget */}
        <div className="clean-card" onClick={() => onNavigate('directory')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div className="card-icon-wrapper" style={{ backgroundColor: 'var(--google-yellow-surface)', color: '#b06000', marginBottom: 0 }}>
              <PhoneCall size={22} />
            </div>
            <span className="brand-badge" style={{ background: 'transparent', border: '1px solid #feefc3', color: '#b06000' }}>
              Direct Call
            </span>
          </div>
          <div className="card-title">Emergency Hotlines & Barangay Orders</div>
          <p className="card-desc">
            Verified phone numbers for 911, Women’s Police Desks, DSWD, and how to get a free 24-hour protection order.
          </p>
          <div style={{ fontSize: '12.5px', color: '#b06000', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>View Hotlines &rarr;</span>
          </div>
        </div>

        {/* Go-Bag Safety Plan Widget */}
        <div className="clean-card" onClick={() => onNavigate('safetyPlan')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div className="card-icon-wrapper" style={{ backgroundColor: 'var(--google-blue-surface)', color: 'var(--google-blue)', marginBottom: 0 }}>
              <CheckSquare size={22} />
            </div>
            <span className="brand-badge" style={{ background: 'transparent', border: '1px solid #dadce0', color: 'var(--text-secondary)' }}>Checklist</span>
          </div>
          <div className="card-title">Escape & Go-Bag Checklist</div>
          <p className="card-desc">
            A quiet checklist of important documents (IDs, birth certificates), emergency money, and keys.
          </p>
          <div style={{ fontSize: '12.5px', color: 'var(--google-blue)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 'auto' }}>
            <span>View Checklist &rarr;</span>
          </div>
        </div>
      </div>
    </div>
  );
}
