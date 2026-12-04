import React, { useCallback, useState } from 'react';
import { MaloxieProvider, useMaloxie } from './context/MaloxieContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import HoloMosaic from './components/HoloMosaic';
import { IntroSplash } from './components/IntroSplash';
import DashboardView from './components/views/DashboardView';
import WorkoutLoggerView from './components/views/WorkoutLoggerView';
import ProgressAnalyticsView from './components/views/ProgressAnalyticsView';
import LibraryAndGoalsView from './components/views/LibraryAndGoalsView';
import CrystalBallAiView from './components/views/CrystalBallAiView';
import { SoapBubbleMaterial } from './components/soap-bubble';
import { MaloxieButton } from './components/ui/MaloxieButton';
import { OfflineIndicator } from './components/ui/OfflineIndicator';
import { PWAInstallButton } from './components/ui/PWAInstallButton';
import { useHabitReminderScheduler } from './hooks/useHabitReminderScheduler';
import type { WorkspaceTab, WorkoutTemplate } from './types/training';

function MaloxieShell() {
  const {
    user,
    authReady,
    unit,
    toggleUnit,
    signInWithGoogle,
    signOut,
    exportTrainingJson,
    cloudSyncStatus,
    retryCloudSync,
    actionError,
    clearActionError,
  } = useMaloxie();

  useHabitReminderScheduler();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [templateToLoad, setTemplateToLoad] = useState<WorkoutTemplate | null>(null);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string>('');
  const [introPhase, setIntroPhase] = useState<'visible' | 'fading' | 'done'>('visible');

  const handleEnterStudio = useCallback(() => {
    setIntroPhase((prev) => {
      if (prev !== 'visible') return prev;
      window.setTimeout(() => {
        setIntroPhase('done');
        window.scrollTo({ top: 0 });
      }, 300);
      return 'fading';
    });
  }, []);

  const handleShowCover = useCallback(() => {
    setIntroPhase('visible');
    window.scrollTo({ top: 0 });
  }, []);

  const navItems: { id: WorkspaceTab; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'logger', label: 'Workout Log' },
    { id: 'progress', label: 'Progress' },
    { id: 'library', label: 'Library' },
    { id: 'ai', label: 'Maloxie AI' },
  ];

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
          onSignOut={signOut}
        />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#08080A] text-[#F5F5F7] flex flex-col overflow-x-clip">
      {/* Obsidian & Burnished-Amber HoloMosaic Atmospheric Backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <HoloMosaic
          color="#08080a"
          metalColor="#f4b86a"
          spectrum="warm"
          tileSize={1.15}
          gap={0.07}
          roundness={0.22}
          bevel={0.34}
          scatter={0.28}
          tilt={0.32}
          swirl={0.9}
          ripple={0.48}
          bands={1.2}
          softness={0.58}
          intensity={0.8}
          saturation={0.74}
          glitter={0.08}
          sheen={0.72}
          grain={0.02}
          speed={0.26}
          opacity={0.72}
          intro={false}
          paused={false}
          dpr={0.85}
          mouseInteraction
          mouseStrength={0.55}
          mouseRadius={0.28}
          flipOnClick={false}
          lightMode={false}
        />
      </div>

      <div className="relative z-10 flex flex-col flex-1">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#08080A]/94 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark + wordmark */}
          <a
            href="#dashboard"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('dashboard');
            }}
            className="inline-flex items-center gap-2.5 text-[21px] font-display font-bold tracking-[-0.035em] text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/assets/maloxie-logo-white.png"
              alt=""
              aria-hidden="true"
              className="h-5 w-auto object-contain select-none pointer-events-none shrink-0"
            />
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
              Log Workout
            </MaloxieButton>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="md:hidden border-t border-white/[0.06] px-4 py-2 flex items-center gap-2 overflow-x-auto">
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
      <div className="relative z-10 border-b border-white/[0.05] bg-[#0B0B0E]/92">
        <div className="max-w-7xl w-full mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
          <div className="flex items-center gap-3">
            <span className="text-zinc-300 font-medium">
              {user
                ? `${user.email} · ${
                    cloudSyncStatus === 'syncing'
                      ? 'Syncing to Cloud...'
                      : cloudSyncStatus === 'error'
                        ? 'Sync Paused'
                        : 'Cloud Synced'
                  }`
                : authReady
                  ? 'Guest Workspace (Local Mode)'
                  : 'Initializing Workspace...'}
            </span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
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
            {user && cloudSyncStatus === 'error' && (
              <MaloxieButton
                variant="secondary"
                size="xs"
                onClick={retryCloudSync}
              >
                Retry Cloud Sync
              </MaloxieButton>
            )}
            <PWAInstallButton size="xs" />
            <MaloxieButton
              variant="subtle"
              size="xs"
              onClick={handleShowCover}
            >
              Cover
            </MaloxieButton>
            <MaloxieButton
              variant="subtle"
              size="xs"
              onClick={exportTrainingJson}
            >
              Export JSON
            </MaloxieButton>
            {user ? (
              <MaloxieButton
                variant="subtle"
                size="xs"
                onClick={signOut}
              >
                Sign Out
              </MaloxieButton>
            ) : (
              <MaloxieButton
                variant="secondary"
                size="xs"
                onClick={signInWithGoogle}
              >
                Sign in with Google
              </MaloxieButton>
            )}
          </div>
        </div>
      </div>

      {actionError && (
        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 pt-4">
          <div className="rounded-2xl bg-[#1f1013]/95 border border-red-500/25 p-3.5 text-xs text-red-200 flex items-center justify-between gap-4">
            <span>{actionError}</span>
            <div className="flex items-center gap-2.5 shrink-0">
              {user && cloudSyncStatus === 'error' && (
                <MaloxieButton variant="secondary" size="xs" onClick={retryCloudSync}>
                  Retry Sync
                </MaloxieButton>
              )}
              <MaloxieButton variant="subtle" size="xs" onClick={clearActionError}>
                Dismiss
              </MaloxieButton>
            </div>
          </div>
        </div>
      )}

      {/* Main Viewport */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-6 py-8">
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
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] py-6 px-6 flex flex-col items-center justify-center gap-1.5 text-center text-xs text-zinc-500">
        <div className="flex items-center justify-center gap-2">
          <img
            src="/assets/maloxie-logo-white.png"
            alt=""
            aria-hidden="true"
            className="h-3.5 w-auto object-contain opacity-80 select-none pointer-events-none shrink-0"
          />
          <span>Maloxie Strength Log &amp; AI Training Studio · {user ? 'Cloud Synced' : 'Local Workspace'}</span>
        </div>
        <p className="text-[11px] text-zinc-500/75">
          Components from React Bits and React Drops
        </p>
      </footer>
      </div>
      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SoapBubbleMaterial environment="studio">
        <MaloxieProvider>
          <MaloxieShell />
        </MaloxieProvider>
      </SoapBubbleMaterial>
    </ErrorBoundary>
  );
}
