import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MaloxieProvider, hasStaySignedInHint, useMaloxie } from './context/MaloxieContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LicenseGate, useLicense } from './components/LicenseGate';
import HoloMosaic from './components/HoloMosaic';
import { IntroSplash } from './components/IntroSplash';
import {
  CustomerOnboarding,
  hasCompletedOnboarding,
  markOnboardingComplete,
  type TrainingFocusId,
} from './components/CustomerOnboarding';
import DashboardView from './components/views/DashboardView';
import WorkoutLoggerView from './components/views/WorkoutLoggerView';
import ProgressAnalyticsView from './components/views/ProgressAnalyticsView';
import LibraryAndGoalsView from './components/views/LibraryAndGoalsView';
import CrystalBallAiView from './components/views/CrystalBallAiView';
import { SoapBubbleMaterial } from './components/soap-bubble';
import { MaloxieButton } from './components/ui/MaloxieButton';
import { LanguageSwitcher } from './components/ui/LanguageSwitcher';
import { OfflineIndicator } from './components/ui/OfflineIndicator';
import { PWAInstallButton } from './components/ui/PWAInstallButton';
import { SupportContactButton } from './components/ui/SupportContactButton';
import { useHabitReminderScheduler } from './hooks/useHabitReminderScheduler';
import type { WorkspaceTab, WorkoutTemplate } from './types/training';

function MaloxieShell() {
  const {
    user,
    authReady,
    dataLoading,
    unit,
    workouts,
    templates,
    toggleUnit,
    addMeasurement,
    saveGoal,
    signInWithGoogle,
    switchAccount,
    signOut,
    cloudSyncStatus,
    retryCloudSync,
    actionError,
    clearActionError,
  } = useMaloxie();
  const { t } = useLanguage();
  const { license, isDemoMode, exitDemoMode, openSubscriptionModal } = useLicense();

  useHabitReminderScheduler();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [templateToLoad, setTemplateToLoad] = useState<WorkoutTemplate | null>(null);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string>('');
  const [introPhase, setIntroPhase] = useState<'visible' | 'fading' | 'done'>(
    isDemoMode ? 'done' : 'visible'
  );
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const onboardingScopeKey = user?.uid ?? 'guest';
  const onboardingCheckedRef = useRef<string | null>(null);

  const hasAutoEnteredRef = useRef(false);
  const explicitSignOutRef = useRef(false);

  // Skip intro splash directly when entering free Demo Mode
  useEffect(() => {
    if (isDemoMode) {
      setIntroPhase('done');
      setOnboardingOpen(false);
    }
  }, [isDemoMode]);

  // Stay signed in automatically across page reloads & app restarts when user already has an active Firebase session
  useEffect(() => {
    if (isDemoMode || !authReady) return;
    if (user && !hasAutoEnteredRef.current && !explicitSignOutRef.current) {
      hasAutoEnteredRef.current = true;
      setIntroPhase('done');
    } else if (!user) {
      hasAutoEnteredRef.current = false;
      explicitSignOutRef.current = false;
    }
  }, [authReady, isDemoMode, user]);

  // Show customer onboarding once for new subscribed users entering the workspace with no workouts yet
  useEffect(() => {
    if (isDemoMode || introPhase !== 'done' || !authReady || (user && dataLoading)) return;
    if (onboardingCheckedRef.current === onboardingScopeKey) return;
    onboardingCheckedRef.current = onboardingScopeKey;
    if (!hasCompletedOnboarding(onboardingScopeKey) && workouts.length === 0) {
      setOnboardingOpen(true);
    }
  }, [authReady, dataLoading, introPhase, isDemoMode, onboardingScopeKey, user, workouts.length]);

  const handleCompleteOnboarding = useCallback(
    (options: {
      focus: TrainingFocusId;
      preferredSplitId: string;
      startTemplate?: WorkoutTemplate;
    }) => {
      markOnboardingComplete(onboardingScopeKey, {
        focus: options.focus,
        preferredSplitId: options.preferredSplitId,
      });
      setOnboardingOpen(false);
      if (options.startTemplate) {
        setTemplateToLoad(options.startTemplate);
        setActiveTab('logger');
      } else {
        setActiveTab('dashboard');
      }
      window.scrollTo({ top: 0 });
    },
    [onboardingScopeKey]
  );

  const handleSkipOnboarding = useCallback(() => {
    markOnboardingComplete(onboardingScopeKey, {
      focus: 'strength',
      preferredSplitId: 'tpl_push_strength',
    });
    setOnboardingOpen(false);
    window.scrollTo({ top: 0 });
  }, [onboardingScopeKey]);

  const handleEnterStudio = useCallback(() => {
    explicitSignOutRef.current = false;
    setIntroPhase((prev) => {
      if (prev !== 'visible') return prev;
      window.setTimeout(() => {
        setIntroPhase('done');
        window.scrollTo({ top: 0 });
      }, 300);
      return 'fading';
    });
  }, []);

  const handleSwitchAccount = useCallback(async () => {
    setSwitchingAccount(true);
    try {
      return await switchAccount();
    } finally {
      setSwitchingAccount(false);
    }
  }, [switchAccount]);

  const handleSignOut = useCallback(async () => {
    explicitSignOutRef.current = true;
    await signOut();
  }, [signOut]);

  const navItems: { id: WorkspaceTab; label: string }[] = [
    { id: 'dashboard', label: t.nav.dashboard },
    { id: 'logger', label: t.nav.logger },
    { id: 'progress', label: t.nav.progress },
    { id: 'library', label: t.nav.library },
    { id: 'ai', label: t.nav.ai },
  ];

  // Prevent flashing the sign-in cover while Firebase restores a previously signed-in session
  if (!authReady && hasStaySignedInHint() && introPhase === 'visible') {
    return (
      <div className="min-h-[100dvh] w-full bg-[#FFFFFF] text-[#261A66] flex flex-col items-center justify-center gap-4 px-6 text-center">
        <span aria-hidden="true" className="maloxie-logo-mark h-7 w-8 animate-pulse" />
        <p className="text-sm font-medium text-[#5B528C]">{t.auth.restoringSession}</p>
        <OfflineIndicator />
      </div>
    );
  }

  if (introPhase !== 'done') {
    return (
      <>
        <IntroSplash
          fadingOut={introPhase === 'fading'}
          user={user}
          authReady={authReady}
          actionError={actionError}
          onClearError={clearActionError}
          onEnter={handleEnterStudio}
          onSignIn={signInWithGoogle}
          onSwitchAccount={handleSwitchAccount}
          onSignOut={handleSignOut}
          onManageLicense={openSubscriptionModal}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (onboardingOpen) {
    return (
      <CustomerOnboarding
        planName={license?.planName}
        unit={unit}
        templates={templates}
        onToggleUnit={toggleUnit}
        onAddMeasurement={addMeasurement}
        onSaveGoal={saveGoal}
        onComplete={handleCompleteOnboarding}
        onSkip={handleSkipOnboarding}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-[#FFFFFF] text-[#261A66] flex flex-col overflow-x-clip">
      {/* Crisp White & Scarlet Bikini HoloMosaic Atmospheric Backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <HoloMosaic
          color="#eae6f8"
          metalColor="#4c3bb5"
          spectrum="cool"
          tileSize={1.06}
          gap={0.095}
          roundness={0.22}
          bevel={0.62}
          scatter={0.32}
          tilt={0.38}
          swirl={0.95}
          ripple={0.52}
          bands={1.35}
          softness={0.55}
          intensity={0.48}
          saturation={0.65}
          glitter={0.22}
          sheen={0.85}
          grain={0.015}
          speed={0.3}
          opacity={0.95}
          intro
          paused={false}
          dpr={1.15}
          mouseInteraction
          mouseStrength={0.62}
          mouseRadius={0.3}
          flipOnClick
          lightMode
        />
      </div>

      <div className="relative z-10 flex flex-col flex-1">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/92 border-b border-[#261A66]/[0.12] backdrop-blur-[4px]">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark + wordmark */}
          <a
            href="#dashboard"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('dashboard');
            }}
            className="inline-flex items-center gap-2.5 text-[21px] font-display font-bold tracking-[-0.035em] text-[#261A66] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span aria-hidden="true" className="maloxie-logo-mark h-5 w-6 shrink-0" />
            <span>Maloxie</span>
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-2.5 text-[13px] font-medium">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <MaloxieButton
                  key={item.id}
                  variant={active ? 'primary' : 'subtle'}
                  size="xs"
                  onClick={() => setActiveTab(item.id)}
                >
                  {item.label}
                </MaloxieButton>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            <MaloxieButton
              variant="primary"
              size="md"
              onClick={() => setActiveTab('logger')}
            >
              {t.nav.logWorkout}
            </MaloxieButton>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="md:hidden border-t border-[#261A66]/[0.1] px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {navItems.map((item) => (
            <MaloxieButton
              key={item.id}
              variant={activeTab === item.id ? 'primary' : 'subtle'}
              size="xs"
              onClick={() => setActiveTab(item.id)}
            >
              {item.label}
            </MaloxieButton>
          ))}
        </div>
      </header>

      {/* Workspace Utility Strip (below header per Top Bar Contract) */}
      <div className="relative z-10 border-b border-[#261A66]/[0.08] bg-[#F7F6FC]/92">
        <div className="max-w-7xl w-full mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5B528C]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[#261A66] font-medium">
              {isDemoMode
                ? 'Demo Mode · Sample Data (Not Saved)'
                : user
                  ? `${user.email || user.displayName || 'Athlete'} · ${
                      cloudSyncStatus === 'syncing'
                        ? t.auth.syncingCloud
                        : cloudSyncStatus === 'error'
                          ? t.auth.syncPaused
                          : t.auth.cloudSynced
                    }`
                  : authReady
                    ? t.auth.guestWorkspace
                    : t.auth.initializingWorkspace}
            </span>
            <span aria-hidden="true" className="text-[#261A66]/35">·</span>
            <div className="inline-flex items-center gap-1">
              {(['kg', 'lbs'] as const).map((u) => (
                <MaloxieButton
                  key={u}
                  variant={unit === u ? 'primary' : 'subtle'}
                  size="xs"
                  onClick={() => toggleUnit(u)}
                  className="!min-h-[1.5rem] !px-2.5 font-mono"
                >
                  {u}
                </MaloxieButton>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!isDemoMode && user && cloudSyncStatus === 'error' && (
              <MaloxieButton
                variant="secondary"
                size="xs"
                onClick={retryCloudSync}
              >
                {t.auth.retryCloudSync}
              </MaloxieButton>
            )}
            <LanguageSwitcher size="xs" />
            <PWAInstallButton size="xs" />
            <SupportContactButton size="xs" />
            {isDemoMode ? (
              <MaloxieButton
                variant="primary"
                size="xs"
                onClick={exitDemoMode}
                data-testid="demo-unlock-btn"
              >
                Unlock / Subscribe
              </MaloxieButton>
            ) : (
              <>
                <MaloxieButton
                  variant="subtle"
                  size="xs"
                  onClick={() => setOnboardingOpen(true)}
                  data-testid="open-onboarding-btn"
                >
                  Setup Guide
                </MaloxieButton>
                <MaloxieButton
                  variant="subtle"
                  size="xs"
                  onClick={openSubscriptionModal}
                  data-testid="manage-license-btn"
                  title={
                    license
                      ? `Active plan: ${license.planName}${license.priceLabel ? ` (${license.priceLabel})` : ''}`
                      : 'Manage Subscription'
                  }
                >
                  Manage Subscription
                </MaloxieButton>
                {user ? (
                  <>
                    <MaloxieButton
                      variant="secondary"
                      size="xs"
                      disabled={switchingAccount}
                      onClick={() => void handleSwitchAccount()}
                      data-testid="switch-account-btn"
                    >
                      {switchingAccount ? t.auth.switchingAccount : t.auth.switchAccount}
                    </MaloxieButton>
                    <MaloxieButton
                      variant="subtle"
                      size="xs"
                      onClick={() => void handleSignOut()}
                    >
                      {t.auth.signOut}
                    </MaloxieButton>
                  </>
                ) : (
                  <MaloxieButton
                    variant="secondary"
                    size="xs"
                    onClick={signInWithGoogle}
                  >
                    {t.auth.signInWithGoogle}
                  </MaloxieButton>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {isDemoMode && (
        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 pt-4">
          <div className="rounded-2xl border border-[#EF5F18]/35 bg-[#FFF7F3]/95 px-4 py-3 text-xs text-[#261A66] flex flex-wrap items-center justify-between gap-3">
            <span>
              <strong>Demo Mode (Sample Data)</strong> — Changes are not saved. Subscribe to a
              monthly plan to save workouts &amp; sync to the cloud.
            </span>
            <MaloxieButton
              variant="primary"
              size="xs"
              onClick={exitDemoMode}
              data-testid="demo-banner-subscribe-btn"
            >
              Unlock / Subscribe
            </MaloxieButton>
          </div>
        </div>
      )}

      {actionError && (
        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 pt-4">
          <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-center justify-between gap-4">
            <span>{actionError}</span>
            <div className="flex items-center gap-2.5 shrink-0">
              {user && cloudSyncStatus === 'error' && (
                <MaloxieButton variant="secondary" size="xs" onClick={retryCloudSync}>
                  {t.auth.retrySync}
                </MaloxieButton>
              )}
              <MaloxieButton variant="subtle" size="xs" onClick={clearActionError}>
                {t.auth.dismiss}
              </MaloxieButton>
            </div>
          </div>
        </div>
      )}

      {/* Main Viewport */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        <ErrorBoundary compact resetKey={activeTab}>
          <div key={activeTab} className="maloxie-view-enter">
            {activeTab === 'dashboard' && (
              <DashboardView
                onNavigate={setActiveTab}
                onAskCrystalBall={(prompt) => {
                  setAiInitialPrompt(prompt);
                  setActiveTab('ai');
                }}
              />
            )}
            {activeTab === 'logger' && (
              <WorkoutLoggerView
                selectedTemplateToLoad={templateToLoad}
                onClearTemplateToLoad={() => setTemplateToLoad(null)}
              />
            )}
            {activeTab === 'progress' && <ProgressAnalyticsView />}
            {activeTab === 'library' && (
              <LibraryAndGoalsView
                onStartTemplate={(tpl) => {
                  setTemplateToLoad(tpl);
                  setActiveTab('logger');
                }}
              />
            )}
            {activeTab === 'ai' && (
              <CrystalBallAiView
                initialPrompt={aiInitialPrompt}
                onClearInitialPrompt={() => setAiInitialPrompt('')}
              />
            )}
          </div>
        </ErrorBoundary>
      </main>

      <footer className="relative z-10 border-t border-[#261A66]/[0.1] py-6 px-6 flex flex-col items-center justify-center gap-2 text-center text-xs text-[#5B528C]">
        <div className="flex items-center justify-center gap-2 text-[#261A66] font-medium">
          <span aria-hidden="true" className="maloxie-logo-mark h-3.5 w-4 shrink-0" />
          <span>
            {isDemoMode
              ? 'Demo Mode · Sample data only (changes are not saved)'
              : user
                ? t.workspace.footerCloud
                : t.workspace.footerLocal}
          </span>
        </div>
        <SupportContactButton size="xs" variant="subtle" showEmailInline />
        <p className="text-[11px] text-[#5B528C]/80">
          {t.cover.footerComponents}
        </p>
      </footer>
      </div>
      <OfflineIndicator />
    </div>
  );
}

function LicensedApp() {
  const { isDemoMode } = useLicense();
  return (
    <MaloxieProvider demoMode={isDemoMode}>
      <MaloxieShell />
    </MaloxieProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <SoapBubbleMaterial environment="studio">
          <LicenseGate>
            <LicensedApp />
          </LicenseGate>
        </SoapBubbleMaterial>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
