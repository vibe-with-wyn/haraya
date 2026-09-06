import React, { useState, useEffect } from 'react';
import Header from './components/Layout/Header';
import DashboardHeader from './components/Dashboard/DashboardHeader';
import BottomNav from './components/Layout/BottomNav';
import QuickEscapeBtn from './components/common/QuickEscapeBtn';
import LandingPage from './components/Landing/LandingPage';
import UserDashboard from './components/Dashboard/UserDashboard';
import CalculatorCover from './components/Camouflage/CalculatorCover';
import DuressView from './components/Camouflage/DuressView';
import SosModal from './components/SOS/SosModal';
import LockerView from './components/EvidenceLocker/LockerView';
import TriageWizard from './components/SmartTriage/TriageWizard';
import HotlineList from './components/Directory/HotlineList';
import GoBagChecklist from './components/SafetyPlan/GoBagChecklist';
import SetupModal from './components/Onboarding/SetupModal';
import SecuritySettingsModal from './components/Dashboard/SecuritySettingsModal';

export default function App() {
  // 1. Initialize mode with strict stealth lock from sessionStorage
  const [appMode, setAppMode] = useState(() => {
    const savedMode = sessionStorage.getItem('haraya_app_mode');
    if (savedMode === 'camouflage' || savedMode === 'duress') {
      return savedMode;
    }
    return 'landing';
  });

  const [dashboardTab, setDashboardTab] = useState('home');
  const [language, setLanguage] = useState('en');
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [showSecuritySettings, setShowSecuritySettings] = useState(false);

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
      } else {
        sessionStorage.setItem('haraya_app_mode', mode);
      }
      // Keep URL clean without revealing query parameters
      window.history.replaceState(null, '', window.location.pathname);
    } catch (e) {
      console.error(e);
    }
  };

  // 3. Unbreakable Stealth Lock: Refuse to leave stealth (Calculator/Notes) on browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const lockedMode = sessionStorage.getItem('haraya_app_mode');
      if (lockedMode === 'camouflage' || lockedMode === 'duress') {
        // Enforce stay within decoy stealth modes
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
      {/* 1. CAMOUFLAGE DECOY MODE (CALCULATOR) */}
      {appMode === 'camouflage' && (
        <CalculatorCover
          onUnlockRealApp={() => {
            sessionStorage.setItem('haraya_authenticated', 'true');
            updateAppMode('dashboard');
            setDashboardTab('home');
          }}
          onUnlockDuress={() => updateAppMode('duress')}
          onExitToLanding={() => updateAppMode('landing')}
        />
      )}

      {/* 2. DURESS SAFE DECOY MODE (NOTES) */}
      {appMode === 'duress' && (
        <DuressView
          onLockAgain={() => updateAppMode('camouflage')}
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
                // Check if user wants to setup or enter calculator lock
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
              <TriageWizard language={language} onBack={() => setDashboardTab('home')} />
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

      {/* Persistent Panic Quick Escape Floating Button (Only displayed on landing and dashboard, hidden in decoy modes) */}
      {(appMode === 'landing' || appMode === 'dashboard') && <QuickEscapeBtn />}
    </div>
  );
}
