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

export default function App() {
  const [appMode, setAppMode] = useState('landing'); // 'landing' | 'dashboard' | 'camouflage' | 'duress'
  const [dashboardTab, setDashboardTab] = useState('home'); // 'home' | 'sos' | 'evidence' | 'triage' | 'directory' | 'safetyPlan'
  const [language, setLanguage] = useState('en');

  // Check URL params for stealth launch (e.g. from PWA icon: ?mode=stealth)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'stealth') {
      setAppMode('camouflage');
    }
  }, []);

  // 60-second inactivity auto-lock for privacy when inside Dashboard
  useEffect(() => {
    let timer;
    const resetTimer = () => {
      clearTimeout(timer);
      if (appMode === 'dashboard') {
        timer = setTimeout(() => {
          setAppMode('camouflage');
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
    <div className="app-container">
      {/* 1. CAMOUFLAGE DECOY MODE */}
      {appMode === 'camouflage' && (
        <CalculatorCover
          onUnlockRealApp={() => {
            setAppMode('dashboard');
            setDashboardTab('home');
          }}
          onUnlockDuress={() => setAppMode('duress')}
          onExitToLanding={() => setAppMode('landing')}
        />
      )}

      {/* 2. DURESS SAFE DECOY MODE */}
      {appMode === 'duress' && (
        <DuressView onLockAgain={() => setAppMode('camouflage')} />
      )}

      {/* 3. PUBLIC ADVOCACY LANDING PAGE */}
      {appMode === 'landing' && (
        <>
          <Header
            language={language}
            setLanguage={setLanguage}
            onEnterStealth={() => setAppMode('camouflage')}
            activeTab="landing"
            setActiveTab={() => {}}
          />
          <main style={{ flex: 1 }}>
            <LandingPage
              language={language}
              onEnterStealth={() => setAppMode('camouflage')}
              onOpenDashboard={() => {
                setAppMode('dashboard');
                setDashboardTab('home');
              }}
            />
          </main>
        </>
      )}

      {/* 4. USER CRISIS DASHBOARD (AUTHENTICATED & SECURED) */}
      {appMode === 'dashboard' && (
        <>
          <DashboardHeader
            language={language}
            setLanguage={setLanguage}
            onLockSession={() => setAppMode('camouflage')}
            onExitToPublic={() => setAppMode('landing')}
          />

          <main style={{ flex: 1 }}>
            {dashboardTab === 'home' && (
              <UserDashboard onNavigate={(tab) => setDashboardTab(tab)} />
            )}

            {dashboardTab === 'sos' && (
              <SosModal onClose={() => setDashboardTab('home')} />
            )}

            {dashboardTab === 'evidence' && (
              <LockerView />
            )}

            {dashboardTab === 'triage' && (
              <TriageWizard language={language} />
            )}

            {dashboardTab === 'directory' && (
              <HotlineList />
            )}

            {dashboardTab === 'safetyPlan' && (
              <GoBagChecklist />
            )}
          </main>

          {/* Mobile Bottom Nav is only visible inside the User Dashboard */}
          <BottomNav activeTab={dashboardTab} setActiveTab={setDashboardTab} />
        </>
      )}

      {/* Persistent Panic Quick Escape Floating Button across all pages */}
      <QuickEscapeBtn />
    </div>
  );
}
