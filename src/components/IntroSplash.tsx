import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import MetallicPaint from './MetallicPaint';
import { SilkBackdrop } from './SilkBackdrop';
import { MaloxieButton } from './ui/MaloxieButton';
import { PWAInstallButton } from './ui/PWAInstallButton';

interface IntroSplashProps {
  fadingOut?: boolean;
  user: User | null;
  authReady: boolean;
  actionError?: string | null;
  onClearError?: () => void;
  onEnter: () => void;
  onSignIn: () => Promise<boolean>;
  onSignOut: () => Promise<void>;
}

export function IntroSplash({
  fadingOut = false,
  user,
  authReady,
  actionError,
  onClearError,
  onEnter,
  onSignIn,
  onSignOut,
}: IntroSplashProps) {
  const [replayKey, setReplayKey] = useState(0);
  const [contentVisible, setContentVisible] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setContentVisible(true), 60);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleReplay = useCallback(() => {
    setReplayKey((k) => k + 1);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in embedded preview iframes
    }
  }, []);

  const handleGoogleClick = useCallback(async () => {
    if (user) {
      onEnter();
      return;
    }
    setSigningIn(true);
    try {
      const ok = await onSignIn();
      if (ok) {
        onEnter();
      }
    } finally {
      setSigningIn(false);
    }
  }, [onEnter, onSignIn, user]);

  const handleSignOutClick = useCallback(async () => {
    setSigningOut(true);
    try {
      await onSignOut();
    } finally {
      setSigningOut(false);
    }
  }, [onSignOut]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (fadingOut) return;
      if (e.key === 'Enter') {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag === 'button' || activeTag === 'a') return;
        e.preventDefault();
        if (user) {
          onEnter();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fadingOut, onEnter, user]);

  return (
    <div
      aria-label="Maloxie Sign In Page"
      className={`relative min-h-[100dvh] w-full overflow-hidden bg-[#08080A] text-[#F5F5F7] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        fadingOut
          ? 'opacity-0 scale-[0.99] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Flowing Obsidian & Burnished-Amber Silk Background */}
      <SilkBackdrop
        baseColor="#08080a"
        silkColor="#4d2c09"
        highlightColor="#e89b3c"
        speed={0.95}
        scale={1.15}
        noiseIntensity={0.85}
        rotation={0.28}
      />

      {/* Centered contrast veil for effortless copy legibility over silk highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,8,10,0.52)_0%,rgba(8,8,10,0.28)_55%,rgba(8,8,10,0.58)_100%)]"
      />

      {/* Scrollable Sign-In Page Layout */}
      <div className="relative z-10 min-h-[100dvh] w-full flex flex-col justify-between">
        {/* Top Cover Bar */}
        <header className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-10 pt-5 sm:pt-7 pb-2 flex items-center justify-between gap-4 shrink-0">
          <div className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <img
              src="/assets/maloxie-logo-white.png"
              alt=""
              aria-hidden="true"
              className="h-5 w-auto object-contain select-none pointer-events-none shrink-0"
            />
            <span className="font-display text-[21px] font-bold tracking-[-0.035em] text-white">
              Maloxie
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton size="sm" />
            <MaloxieButton
              variant="subtle"
              size="sm"
              onClick={handleToggleFullscreen}
            >
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </MaloxieButton>
          </div>
        </header>

        {/* Centered Vertical Hero & Feature Strip */}
        <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-5 sm:px-10 pt-4 pb-8 sm:pt-6 sm:pb-10 flex flex-col items-center justify-center">
          <div
            className={`w-full flex flex-col items-center text-center transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              contentVisible && !fadingOut
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-3'
            }`}
          >
            {/* Centered Interactive MetallicPaint Emblem */}
            <div
              role="button"
              tabIndex={0}
              onClick={handleReplay}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleReplay();
                }
              }}
              title="Tap emblem to pour again"
              aria-label="Replay Maloxie Metallic Emblem"
              className="group relative w-[168px] h-[142px] sm:w-[210px] sm:h-[176px] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4B86A] rounded-3xl mb-3 sm:mb-4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(232,155,60,0.28)_0%,rgba(140,82,16,0.12)_52%,transparent_76%)] transition-transform duration-500 group-hover:scale-105"
              />
              <div className="relative w-full h-full">
                <MetallicPaint
                  imageSrc="/assets/maloxie-logo-mask.png"
                  color="#f4b86a"
                  backgroundColor="transparent"
                  density={2.35}
                  softness={0.12}
                  dispersion={0.32}
                  distortion={0.08}
                  edgeBend={0.68}
                  angle={68}
                  speed={1.0}
                  scale={0.86}
                  mouseTilt={0.75}
                  dpr={1.15}
                  replayKey={replayKey}
                  intro
                />
              </div>
            </div>

            {/* Centered Two-Line Display Headline */}
            <h1 className="font-display font-bold tracking-[-0.035em] leading-[1.04] text-balance text-[clamp(2.35rem,5.4vw,4.15rem)] max-w-2xl">
              <span className="block text-white">Heavy iron,</span>
              <span className="block text-[#F4B86A]">measured daily.</span>
            </h1>

            {/* Subtitle */}
            <p className="mt-4 text-sm sm:text-base text-zinc-300/85 max-w-xl leading-relaxed text-balance">
              Sign in to sync your working sets, RPE, rest timers, sleep, and body metrics across
              devices—then enter your focused Maloxie workspace.
            </p>

            {/* Signed-In Status Notice (when authenticated) */}
            {user && (
              <div className="mt-4 inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
                <span>
                  Signed in as{' '}
                  <strong className="font-medium text-white">
                    {user.email || user.displayName || 'Athlete'}
                  </strong>
                </span>
              </div>
            )}

            {/* Action Error Notice */}
            {actionError && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200 flex items-center justify-between gap-3 max-w-md w-full text-left">
                <span>{actionError}</span>
                {onClearError && (
                  <MaloxieButton variant="subtle" size="xs" onClick={onClearError}>
                    Dismiss
                  </MaloxieButton>
                )}
              </div>
            )}

            {/* Centered SoapBubble CTAs */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
              {user ? (
                <>
                  <MaloxieButton
                    variant="primary"
                    size="lg"
                    onClick={onEnter}
                  >
                    <span>Continue as {user.displayName?.split(' ')[0] || 'Athlete'}</span>
                    <span aria-hidden="true">→</span>
                  </MaloxieButton>

                  <MaloxieButton
                    variant="secondary"
                    size="lg"
                    onClick={handleSignOutClick}
                    disabled={signingOut}
                  >
                    {signingOut ? 'Signing out...' : 'Sign Out'}
                  </MaloxieButton>
                </>
              ) : (
                <>
                  <MaloxieButton
                    variant="primary"
                    size="lg"
                    onClick={handleGoogleClick}
                    disabled={signingIn || !authReady}
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#EA4335"
                        d="M12 5.04c1.62 0 3.07.56 4.21 1.65l3.15-3.15C17.45 1.77 14.96 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.87 6.16-4.87Z"
                      />
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.74-2.4 3.59l3.7 2.87c2.16-1.99 3.72-4.92 3.72-8.7Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18L2.18 7.07A11.01 11.01 0 0 0 1 12c0 1.78.43 3.46 1.18 4.93l3.66-2.84Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.7-2.87c-.98.66-2.23 1.06-3.58 1.06-2.86 0-5.29-2.27-6.16-4.87l-3.66 2.84C3.99 20.53 7.7 23 12 23Z"
                      />
                    </svg>
                    <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                  </MaloxieButton>

                  <MaloxieButton
                    variant="secondary"
                    size="lg"
                    onClick={onEnter}
                  >
                    <span>Continue as Guest</span>
                    <span aria-hidden="true">→</span>
                  </MaloxieButton>
                </>
              )}
            </div>

            {/* Quiet Helper Line */}
            <p className="mt-3.5 text-[11px] text-zinc-200/80 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <span>Cloud sync with Google</span>
              <span aria-hidden="true">·</span>
              <span>Guest mode saves locally</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleReplay}
                className="text-white/95 hover:text-[#F4B86A] underline underline-offset-4 transition-colors cursor-pointer"
              >
                Tap emblem to pour again
              </button>
            </p>
          </div>

          {/* Editorial 3-Column Feature Strip */}
          <div className="w-full mt-10 sm:mt-12 pt-7 border-t border-white/[0.1] grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-left">
            <div className="space-y-1.5">
              <p className="text-xs font-mono tabular-nums text-[#F4B86A]">01.</p>
              <h2 className="text-sm font-display font-semibold text-white">
                Set-by-set overload logging
              </h2>
              <p className="text-xs text-zinc-300/85 leading-relaxed">
                Track working sets, reps, RPE 1–10, rest timers with alerts, and previous-session
                deltas in real time.
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-mono tabular-nums text-[#F4B86A]">02.</p>
              <h2 className="text-sm font-display font-semibold text-white">
                PR &amp; readiness analytics
              </h2>
              <p className="text-xs text-zinc-300/85 leading-relaxed">
                Inspect weekly tonnage, Epley 1RM trends, sleep quality, and body metrics with
                offline local caching.
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-mono tabular-nums text-[#F4B86A]">03.</p>
              <h2 className="text-sm font-display font-semibold text-white">
                Maloxie AI Crystal Ball
              </h2>
              <p className="text-xs text-zinc-300/85 leading-relaxed">
                Ask coaching questions grounded in your training history or build periodized
                multi-week and deload blocks.
              </p>
            </div>
          </div>
        </main>

        {/* Minimal Centered Footer */}
        <footer className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-10 pb-7 pt-2 flex flex-col items-center gap-2 text-center text-xs text-zinc-300 shrink-0">
          <div className="inline-flex items-center gap-2 text-white font-medium">
            <img
              src="/assets/maloxie-logo-white.png"
              alt=""
              aria-hidden="true"
              className="h-3.5 w-auto object-contain opacity-95 select-none pointer-events-none shrink-0"
            />
            <span className="font-display tracking-tight">Maloxie</span>
          </div>
          <p className="text-[11px] text-zinc-300/85">
            Heavy iron, measured daily · Strength Log &amp; AI Training Studio
          </p>
          <p className="text-[10px] text-zinc-400/70">
            Components from React Bits and React Drops
          </p>
        </footer>
      </div>
    </div>
  );
}

export default IntroSplash;
