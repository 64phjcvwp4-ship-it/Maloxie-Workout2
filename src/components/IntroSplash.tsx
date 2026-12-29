import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import MetallicPaint from './MetallicPaint';
import HoloMosaic from './HoloMosaic';
import { MaloxieButton } from './ui/MaloxieButton';
import { LanguageSwitcher } from './ui/LanguageSwitcher';
import { PWAInstallButton } from './ui/PWAInstallButton';
import { SupportContactButton } from './ui/SupportContactButton';
import { useLanguage } from '../context/LanguageContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface IntroSplashProps {
  fadingOut?: boolean;
  user: User | null;
  authReady: boolean;
  actionError?: string | null;
  onClearError?: () => void;
  onEnter: () => void;
  onSignIn: () => Promise<boolean>;
  onSwitchAccount?: () => Promise<boolean>;
  onSignOut: () => Promise<void>;
  onManageLicense?: () => void;
}

export function IntroSplash({
  fadingOut = false,
  user,
  authReady,
  actionError,
  onClearError,
  onEnter,
  onSignIn,
  onSwitchAccount,
  onSignOut,
  onManageLicense,
}: IntroSplashProps) {
  const { t } = useLanguage();
  const isOnline = useOnlineStatus();
  const [replayKey, setReplayKey] = useState(0);
  const [contentVisible, setContentVisible] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [emblemReady, setEmblemReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setContentVisible(true), 60);
    return () => window.clearTimeout(timer);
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

  const handleSwitchAccountClick = useCallback(async () => {
    if (!onSwitchAccount) return;
    setSwitchingAccount(true);
    try {
      const ok = await onSwitchAccount();
      if (ok) {
        onEnter();
      }
    } finally {
      setSwitchingAccount(false);
    }
  }, [onEnter, onSwitchAccount]);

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
      className={`relative min-h-[100dvh] w-full overflow-hidden bg-[#FFFFFF] text-[#261A66] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        fadingOut
          ? 'opacity-0 scale-[0.99] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Crisp White & Scarlet Bikini HoloMosaic Tile Backdrop */}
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

      {/* Scrollable Sign-In Page Layout */}
      <div className="relative z-10 min-h-[100dvh] w-full flex flex-col justify-between">
        {/* Top Cover Bar */}
        <header className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-10 pt-5 sm:pt-7 pb-2 flex items-center justify-between gap-3 shrink-0">
          <div className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span aria-hidden="true" className="maloxie-logo-mark h-5 w-6 shrink-0" />
            <span className="font-display text-[21px] font-bold tracking-[-0.035em] text-[#261A66]">
              Maloxie
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
            <LanguageSwitcher size="sm" />
            <PWAInstallButton size="sm" />
            {onManageLicense && (
              <MaloxieButton
                variant="subtle"
                size="sm"
                onClick={onManageLicense}
                data-testid="intro-manage-license-btn"
              >
                Manage / Switch License
              </MaloxieButton>
            )}
            <MaloxieButton
              variant="subtle"
              size="sm"
              onClick={handleToggleFullscreen}
            >
              {isFullscreen ? t.cover.exitFullscreen : t.cover.fullscreen}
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
              title={t.cover.tapToReplay}
              aria-label={t.cover.tapToReplay}
              className="group relative w-[200px] h-[170px] sm:w-[254px] sm:h-[214px] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EF5F18] rounded-3xl mb-3 sm:mb-4"
            >
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Instant static fallback emblem so the intro page always looks complete offline or without WebGL2 */}
                <span
                  aria-hidden="true"
                  className={`maloxie-logo-mark absolute w-[124px] h-[106px] sm:w-[152px] sm:h-[130px] transition-opacity duration-500 ${
                    emblemReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  }`}
                />
                <div
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    emblemReady ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <MetallicPaint
                    imageSrc="/assets/maloxie-logo-mask.png"
                    color="#5440cc"
                    backgroundColor="transparent"
                    lightMode
                    density={2.15}
                    softness={0.14}
                    dispersion={0.32}
                    distortion={0.08}
                    edgeBend={0.68}
                    angle={68}
                    speed={1.0}
                    scale={0.94}
                    mouseTilt={0.75}
                    dpr={1.35}
                    replayKey={replayKey}
                    intro
                    onReadyChange={setEmblemReady}
                  />
                </div>
              </div>
            </div>

            {/* Centered Two-Line Display Headline */}
            <h1 className="font-display font-bold tracking-[-0.035em] leading-[1.04] text-balance text-[clamp(2.35rem,5.4vw,4.15rem)] max-w-2xl">
              <span className="block text-[#261A66]">{t.cover.headlineTop}</span>
              <span className="block text-[#EF5F18]">{t.cover.headlineBottom}</span>
            </h1>

            {/* Subtitle */}
            <p className="mt-4 text-sm sm:text-base text-[#5B528C] max-w-xl leading-relaxed text-balance">
              {t.cover.subtitle}
            </p>

            {/* Signed-In Status Notice (when authenticated) */}
            {user && (
              <div className="mt-4 inline-flex items-center gap-2.5 rounded-xl border border-[#261A66]/15 bg-[#FFFFFF]/90 px-3.5 py-2 text-xs text-[#5B528C] shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#EF5F18] shrink-0" aria-hidden="true" />
                <span>
                  {t.auth.signedInAs}{' '}
                  <strong className="font-medium text-[#261A66]">
                    {user.email || user.displayName || 'Athlete'}
                  </strong>
                </span>
              </div>
            )}

            {/* Action Error Notice */}
            {actionError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center justify-between gap-3 max-w-md w-full text-left">
                <span>{actionError}</span>
                {onClearError && (
                  <MaloxieButton variant="subtle" size="xs" onClick={onClearError}>
                    {t.auth.dismiss}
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
                    <span>{t.auth.continueAs} {user.displayName?.split(' ')[0] || 'Athlete'}</span>
                    <span aria-hidden="true">→</span>
                  </MaloxieButton>

                  {onSwitchAccount && (
                    <MaloxieButton
                      variant="secondary"
                      size="lg"
                      onClick={() => void handleSwitchAccountClick()}
                      disabled={switchingAccount}
                    >
                      {switchingAccount ? t.auth.switchingAccount : t.auth.switchAccount}
                    </MaloxieButton>
                  )}

                  <MaloxieButton
                    variant="subtle"
                    size="lg"
                    onClick={handleSignOutClick}
                    disabled={signingOut}
                  >
                    {signingOut ? t.auth.signingOut : t.auth.signOut}
                  </MaloxieButton>
                </>
              ) : (
                <>
                  <MaloxieButton
                    variant={isOnline ? 'primary' : 'secondary'}
                    size="lg"
                    onClick={handleGoogleClick}
                    disabled={signingIn || (!authReady && isOnline)}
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
                    <span>{signingIn ? t.auth.signingIn : t.auth.signInWithGoogle}</span>
                  </MaloxieButton>

                  <MaloxieButton
                    variant={isOnline ? 'secondary' : 'primary'}
                    size="lg"
                    onClick={onEnter}
                  >
                    <span>{t.auth.continueAsGuest}</span>
                    <span aria-hidden="true">→</span>
                  </MaloxieButton>
                </>
              )}
            </div>

            {!user && !isOnline && (
              <p className="mt-3 text-xs font-medium text-[#C84608] max-w-md text-balance">
                Offline ready — tap Continue as Guest to train now. Google Sign-In works once you reconnect.
              </p>
            )}

            {/* Quiet Helper Line */}
            <p className="mt-3.5 text-[11px] text-[#5B528C] flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <span>{t.cover.cloudSyncLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{t.auth.staySignedInNote}</span>
              <span aria-hidden="true">·</span>
              <span>{t.cover.guestSavesLocally}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleReplay}
                className="text-[#261A66] hover:text-[#C84608] underline underline-offset-4 transition-colors cursor-pointer"
              >
                {t.cover.tapToReplay}
              </button>
            </p>
          </div>

          {/* Editorial 3-Column Feature Strip */}
          <div className="w-full mt-10 sm:mt-12 pt-7 border-t border-[#261A66]/[0.12] grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-left">
            <div className="space-y-1.5">
              <p className="text-xs font-mono tabular-nums text-[#C84608]">01.</p>
              <h2 className="text-sm font-display font-semibold text-[#261A66]">
                {t.cover.pillar1Title}
              </h2>
              <p className="text-xs text-[#5B528C] leading-relaxed">
                {t.cover.pillar1Desc}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-mono tabular-nums text-[#261A66]">02.</p>
              <h2 className="text-sm font-display font-semibold text-[#261A66]">
                {t.cover.pillar2Title}
              </h2>
              <p className="text-xs text-[#5B528C] leading-relaxed">
                {t.cover.pillar2Desc}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-mono tabular-nums text-[#C84608]">03.</p>
              <h2 className="text-sm font-display font-semibold text-[#261A66]">
                {t.cover.pillar3Title}
              </h2>
              <p className="text-xs text-[#5B528C] leading-relaxed">
                {t.cover.pillar3Desc}
              </p>
            </div>
          </div>
        </main>

        {/* Minimal Centered Footer */}
        <footer className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-10 pb-7 pt-2 flex flex-col items-center gap-2 text-center text-xs text-[#5B528C] shrink-0">
          <div className="inline-flex items-center gap-2 text-[#261A66] font-medium">
            <span aria-hidden="true" className="maloxie-logo-mark h-3.5 w-4 shrink-0" />
            <span className="font-display tracking-tight">Maloxie</span>
          </div>
          <p className="text-[11px] text-[#5B528C]">
            {t.cover.footerTagline}
          </p>
          <SupportContactButton size="xs" variant="subtle" showEmailInline />
          <p className="text-[10px] text-[#5B528C]/75">
            {t.cover.footerComponents}
          </p>
        </footer>
      </div>
    </div>
  );
}

export default IntroSplash;
