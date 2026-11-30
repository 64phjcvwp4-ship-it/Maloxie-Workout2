import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import MetallicPaint from './MetallicPaint';
import { SilkBackdrop } from './SilkBackdrop';
import { MaloxieButton } from './ui/MaloxieButton';

interface IntroSplashProps {
  fadingOut: boolean;
  user: User | null;
  onEnter: () => void;
  onSignIn: () => Promise<void>;
}

export function IntroSplash({ fadingOut, user, onEnter, onSignIn }: IntroSplashProps) {
  const [replayKey, setReplayKey] = useState(0);
  const [contentVisible, setContentVisible] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setContentVisible(true), 90);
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
      await onSignIn();
    } finally {
      setSigningIn(false);
    }
  }, [onEnter, onSignIn, user]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (fadingOut) return;
      if (e.key === 'Enter') {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag === 'button' || activeTag === 'a') return;
        e.preventDefault();
        onEnter();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fadingOut, onEnter]);

  return (
    <div
      aria-label="Maloxie Studio Cover"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#08080A] text-[#F5F5F7] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        fadingOut
          ? 'opacity-0 scale-[0.985] pointer-events-none'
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

      {/* Left-biased contrast scrim for crisp headline legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_left_center,rgba(8,8,10,0.62)_0%,transparent_58%)]"
      />

      {/* Top Cover Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-6 pb-2 flex items-center justify-between gap-6">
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

        <MaloxieButton
          variant="subtle"
          size="sm"
          onClick={handleToggleFullscreen}
        >
          {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        </MaloxieButton>
      </header>

      {/* Main Split Hero */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-6 sm:px-10 py-8 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Narrative & Actions */}
          <div
            className={`lg:col-span-6 space-y-6 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              contentVisible && !fadingOut
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-3'
            }`}
          >
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[1px] w-7 bg-[#E89B3C]/80" />
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#F4B86A]">
                Strength &amp; Progressive Overload
              </p>
            </div>

            <h1 className="font-display font-bold tracking-[-0.035em] leading-[1.03] text-balance text-[clamp(2.55rem,4.9vw,4.25rem)]">
              <span className="block text-white">Heavy iron,</span>
              <span className="block text-[#F4B86A]">measured daily.</span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed">
              Log working sets, RPE, rest timers, sleep, and body metrics in one focused studio—then
              build periodized blocks with Maloxie AI.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <MaloxieButton
                variant="primary"
                size="lg"
                onClick={onEnter}
              >
                <span>Open Workspace</span>
                <span aria-hidden="true">→</span>
              </MaloxieButton>

              <MaloxieButton
                variant="secondary"
                size="lg"
                onClick={handleGoogleClick}
                disabled={signingIn}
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
                <span>
                  {signingIn
                    ? 'Connecting...'
                    : user
                      ? `Continue as ${user.displayName?.split(' ')[0] || 'Athlete'}`
                      : 'Sign in with Google'}
                </span>
              </MaloxieButton>
            </div>
          </div>

          {/* Right MetallicPaint Emblem */}
          <div className="lg:col-span-6 flex items-center justify-center">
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
              className="group relative w-[290px] h-[250px] sm:w-[390px] sm:h-[320px] lg:w-[440px] lg:h-[350px] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4B86A] rounded-3xl"
            >
              {/* Burnished-Amber Velvet Backlight Aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(232,155,60,0.24)_0%,rgba(140,82,16,0.1)_48%,transparent_74%)] blur-2xl transition-transform duration-500 group-hover:scale-105"
              />

              <div className="relative w-full h-full">
                <MetallicPaint
                  key={replayKey}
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
                  intro
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Bottom Interactive Hints */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 pb-6 pt-2 flex items-center justify-between gap-4 text-[11px] font-mono text-zinc-500">
        <MaloxieButton
          variant="subtle"
          size="xs"
          onClick={handleReplay}
          className="font-mono"
        >
          Tap emblem to pour again
        </MaloxieButton>
        <MaloxieButton
          variant="subtle"
          size="xs"
          onClick={onEnter}
          className="font-mono"
        >
          Enter ↵ to open workspace
        </MaloxieButton>
      </footer>
    </div>
  );
}

export default IntroSplash;
