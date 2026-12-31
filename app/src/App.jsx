import React, { useState, useEffect } from 'react';
import Header from './components/Layout/Header';
import DashboardHeader from './components/Dashboard/DashboardHeader';
import BottomNav from './components/Layout/BottomNav';
import QuickEscapeBtn from './components/common/QuickEscapeBtn';
import LandingPage from './components/Landing/LandingPage';
import UserDashboard from './components/Dashboard/UserDashboard';
import NotesCamouflageView from './components/Camouflage/NotesCamouflageView';
import LockoutScreen from './components/Camouflage/LockoutScreen';
import SosModal from './components/SOS/SosModal';
import LockerView from './components/EvidenceLocker/LockerView';
import TriageWizard from './components/SmartTriage/TriageWizard';
import HotlineList from './components/Directory/HotlineList';
import GoBagChecklist from './components/SafetyPlan/GoBagChecklist';
import SetupModal from './components/Onboarding/SetupModal';
import SecuritySettingsModal from './components/Dashboard/SecuritySettingsModal';
import { PinService } from './domain/crypto/pin.service';
import { LanguageProvider, useTranslation } from './domain/i18n/language-context';
import { watchServiceWorkerUpdates } from './domain/pwa/pwa-update.service';

function AppContent() {
  const { language, setLanguage } = useTranslation();

  // 1. Initialize mode: Installed PWA opens directly in Camouflage "Notes"
  const [appMode, setAppMode] = useState(() => {
    if (PinService.isLockedOut()) {
      return 'lockout';
    }
    const savedMode = sessionStorage.getItem('haraya_app_mode');
    if (savedMode === 'camouflage' || savedMode === 'lockout') {
      return savedMode;
    }

    // Check if launched as an installed PWA (Standalone mode or via start_url)
    const isStandalone =
      (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      (typeof window !== 'undefined' && window.navigator && window.navigator.standalone === true) ||
      (typeof window !== 'undefined' && window.location.search.includes('app=notes'));

    if (isStandalone) {
      return 'camouflage';
    }

    // Default web browser first-visit displays the landing page
    return 'landing';
  });

  const [dashboardTab, setDashboardTab] = useState('home');
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [showSecuritySettings, setShowSecuritySettings] = useState(false);
  const [pendingUpdateApply, setPendingUpdateApply] = useState(null);

  // Watch for newly deployed PWA Service Worker / build updates and prompt cleanly
  useEffect(() => {
    if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test') return;
    return watchServiceWorkerUpdates((applyUpdate) => {
      setPendingUpdateApply(() => applyUpdate);
    });
  }, []);

  // Theme state with localStorage persistence (default: light)
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('haraya_theme') || 'light';
    } catch (e) {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('haraya_theme', theme);
    } catch (e) {
      console.error(e);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // 2. Authoritative Mode Updater: Keeps the URL completely clean (/)
  const updateAppMode = (mode) => {
    setAppMode(mode);
    try {
      if (mode === 'landing') {
        // Exiting to public landing page acts as a complete logout
        sessionStorage.removeItem('haraya_app_mode');
        sessionStorage.removeItem('haraya_authenticated');
        sessionStorage.removeItem('haraya_triage_chat');
      } else {
        sessionStorage.setItem('haraya_app_mode', mode);
        if (mode === 'camouflage' || mode === 'lockout') {
          sessionStorage.removeItem('haraya_triage_chat');
        }
      }
      // Keep URL clean without revealing query parameters
      window.history.replaceState(null, '', window.location.pathname);
    } catch (e) {
      console.error(e);
    }
  };

  // 3. Unbreakable Stealth Lock: Refuse to leave stealth (Notes/Lockout) on browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      if (PinService.isLockedOut()) {
        setAppMode('lockout');
        window.history.pushState(null, '', window.location.pathname);
        return;
      }
      const lockedMode = sessionStorage.getItem('haraya_app_mode');
      if (lockedMode === 'camouflage' || lockedMode === 'lockout') {
        setAppMode(lockedMode);
        window.history.pushState(null, '', window.location.pathname);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // 4. 60-second inactivity auto-lock for privacy when inside Dashboard
  useEffect(() => {
    let timer;
    const resetTimer = () => {
      clearTimeout(timer);
      if (appMode === 'dashboard') {
        timer = setTimeout(() => {
          updateAppMode('camouflage');
        }, 60000); // 60s
      }
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('touchstart', resetTimer);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
    };
  }, [appMode]);

  return (
    <div className={`app-container ${appMode === 'dashboard' ? 'has-bottom-nav' : ''}`}>
      {/* 1. TEMPORARY LOCKOUT / "BRICKED" ERROR SCREEN */}
      {appMode === 'lockout' && (
        <LockoutScreen
          onUnlockAllowed={() => updateAppMode('camouflage')}
          onMasterBypass={() => updateAppMode('camouflage')}
          onExitToLanding={() => {
            PinService.clearLockout();
            updateAppMode('landing');
          }}
        />
      )}

      {/* 2. CAMOUFLAGE DECOY MODE (PERSONAL NOTES) */}
      {appMode === 'camouflage' && (
        <NotesCamouflageView
          onUnlockMaster={() => {
            sessionStorage.setItem('haraya_authenticated', 'true');
            updateAppMode('dashboard');
            setDashboardTab('home');
          }}
          onTriggerLockout={() => updateAppMode('lockout')}
          onExitToLanding={() => updateAppMode('landing')}
        />
      )}

      {/* 3. PUBLIC ADVOCACY LANDING PAGE */}
      {appMode === 'landing' && (
        <>
          <Header
            language={language}
            setLanguage={setLanguage}
            onEnterStealth={() => updateAppMode('camouflage')}
            activeTab="landing"
            setActiveTab={() => {}}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
          <main style={{ flex: 1 }}>
            <LandingPage
              language={language}
              onEnterStealth={() => updateAppMode('camouflage')}
              onOpenDashboard={() => {
                const saved = localStorage.getItem('haraya_pin_config');
                if (!saved) {
                  setShowSetupModal(true);
                } else {
                  updateAppMode('camouflage');
                }
              }}
            />
          </main>

          {/* First-Time Setup Modal */}
          {showSetupModal && (
            <SetupModal
              onClose={() => setShowSetupModal(false)}
              onComplete={() => {
                setShowSetupModal(false);
                updateAppMode('camouflage');
              }}
            />
          )}
        </>
      )}

      {/* 4. USER CRISIS DASHBOARD (AUTHENTICATED & SECURED) */}
      {appMode === 'dashboard' && (
        <>
          <DashboardHeader
            language={language}
            setLanguage={setLanguage}
            onLockSession={() => updateAppMode('camouflage')}
            onOpenSecuritySettings={() => setShowSecuritySettings(true)}
            theme={theme}
            onToggleTheme={toggleTheme}
          />

          <main className="dashboard-main-content">
            {dashboardTab === 'home' && (
              <UserDashboard onNavigate={(tab) => setDashboardTab(tab)} />
            )}

            {dashboardTab === 'sos' && (
              <SosModal onClose={() => setDashboardTab('home')} />
            )}

            {dashboardTab === 'evidence' && (
              <LockerView onBack={() => setDashboardTab('home')} />
            )}

            {dashboardTab === 'triage' && (
              <TriageWizard language={language} onBack={() => setDashboardTab('home')} onNavigate={(tab) => setDashboardTab(tab)} />
            )}

            {dashboardTab === 'directory' && (
              <HotlineList onBack={() => setDashboardTab('home')} />
            )}

            {dashboardTab === 'safetyPlan' && (
              <GoBagChecklist onBack={() => setDashboardTab('home')} />
            )}
          </main>

          {/* In-Dashboard Security Settings Modal */}
          {showSecuritySettings && (
            <SecuritySettingsModal
              onClose={() => setShowSecuritySettings(false)}
            />
          )}

          {/* Mobile Bottom Nav is only visible inside the User Dashboard */}
          <BottomNav activeTab={dashboardTab} setActiveTab={setDashboardTab} />
        </>
      )}

      {/* Discreet PWA Update Banner (hidden during Lockout; neutral wording for stealth) */}
      {pendingUpdateApply && appMode !== 'lockout' && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            top: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1200,
            maxWidth: 'min(420px, calc(100vw - 24px))',
            width: 'max-content',
            background: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '12px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.18)',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '12.5px'
          }}
        >
          <span style={{ lineHeight: 1.35 }}>
            {appMode === 'camouflage'
              ? 'Notes update ready. Refresh to load the latest version.'
              : 'A new update is ready. Refresh to load the latest version.'}
          </span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => pendingUpdateApply()}
            style={{ padding: '4px 10px', fontSize: '12px', minHeight: '28px', flexShrink: 0 }}
          >
            Refresh now
          </button>
          <button
            type="button"
            onClick={() => setPendingUpdateApply(null)}
            aria-label="Dismiss update notification"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-tertiary)',
              cursor: 'pointer',
              padding: '2px 4px',
              fontSize: '15px',
              lineHeight: 1,
              flexShrink: 0
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Persistent Panic Quick Escape Floating Button */}
      {(appMode === 'landing' || appMode === 'dashboard') && <QuickEscapeBtn />}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
