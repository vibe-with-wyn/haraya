import React from 'react';
import { LayoutDashboard, ShieldAlert, Lock, Compass, PhoneCall, CheckSquare } from 'lucide-react';

export default function BottomNav({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'home', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'sos', label: 'SOS', icon: ShieldAlert, alert: true },
    { id: 'evidence', label: 'Locker', icon: Lock },
    { id: 'triage', label: 'Triage', icon: Compass },
    { id: 'directory', label: 'Hotlines', icon: PhoneCall },
    { id: 'safetyPlan', label: 'Plan', icon: CheckSquare }
  ];

  return (
    <nav className="mobile-bottom-nav" aria-label="Dashboard Bottom Navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
            style={{ color: item.alert && !isActive ? 'var(--google-red)' : undefined }}
          >
            <Icon size={20} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
