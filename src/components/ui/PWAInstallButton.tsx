import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckmarkCircle02Icon,
  Copy01Icon,
  Download04Icon,
  LinkSquare02Icon,
  SmartPhone01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { usePWAInstall, type PWAInstallPlatform } from '../../hooks/usePWAInstall';
import { useLanguage } from '../../context/LanguageContext';
import { MaloxieButton } from './MaloxieButton';

interface PWAInstallButtonProps {
  size?: 'xs' | 'sm';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ size = 'xs' }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, isInIframe, install } = usePWAInstall();
  const { t } = useLanguage();
  const [showGuide, setShowGuide] = useState(false);
  const [selectedTab, setSelectedTab] = useState<PWAInstallPlatform>('android');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [androidMethod, setAndroidMethod] = useState<'chrome' | 'samsung' | 'edge'>('chrome');

  useEffect(() => {
    if (isIOS) {
      setSelectedTab('ios');
    } else {
      setSelectedTab('android');
    }
  }, [isIOS, isAndroid]);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const appUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleClick = async () => {
    if (isInstallable && !isAndroid) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const handleDirectPrompt = async () => {
    const accepted = await install();
    if (accepted) {
      setShowGuide(false);
    }
  };

  const handleCopyUrl = async () => {
    if (!appUrl) return;
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  const guideModal =
    showGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#261A66]/45 backdrop-blur-sm p-4"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-md rounded-3xl border border-[#261A66]/15 bg-[#FFFFFF] p-6 shadow-2xl space-y-4 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#C84608]">
                    {selectedTab === 'android'
                      ? 'Android App Options'
                      : selectedTab === 'ios'
                        ? 'iPhone & iPad Safari'
                        : 'Desktop App Mode'}
                  </p>
                  <h3 id="pwa-install-title" className="text-lg font-display font-semibold text-[#261A66] mt-1">
                    {t.pwa.modalTitle}
                  </h3>
                </div>
                <span className="h-9 w-9 rounded-2xl bg-[#EF5F18]/12 text-[#EF5F18] flex items-center justify-center shrink-0">
                  <HugeiconsIcon icon={SmartPhone01Icon} size={18} />
                </span>
              </div>

              {/* Platform Switcher */}
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#F7F6FC] p-1.5 border border-[#261A66]/10">
                {(
                  [
                    { id: 'android', label: t.pwa.androidTab },
                    { id: 'ios', label: t.pwa.iosTab },
                    { id: 'desktop', label: t.pwa.desktopTab },
                  ] as const
                ).map((tab) => {
                  const active = selectedTab === tab.id;
                  return (
                    <MaloxieButton
                      key={tab.id}
                      variant={active ? 'secondary' : 'subtle'}
                      size="xs"
                      onClick={() => setSelectedTab(tab.id)}
                      className="w-full !min-h-[2rem]"
                    >
                      {tab.label}
                    </MaloxieButton>
                  );
                })}
              </div>

              {selectedTab === 'android' && (
                <div className="space-y-3.5 text-xs text-[#5B528C] leading-relaxed">
                  {isInstallable && (
                    <div className="rounded-2xl border border-[#EF5F18]/25 bg-[#FFF6F1] p-3.5 space-y-2.5">
                      <p className="text-[#261A66] font-medium">
                        Chrome / Chromium native install is ready on this device.
                      </p>
                      <MaloxieButton
                        variant="primary"
                        size="sm"
                        onClick={() => void handleDirectPrompt()}
                        className="w-full"
                      >
                        <HugeiconsIcon icon={Download04Icon} size={14} />
                        <span>{t.pwa.installAndroidNow}</span>
                      </MaloxieButton>
                    </div>
                  )}

                  {/* Android Browser Options Selector */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#261A66]">
                      Choose Your Android Browser
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'chrome', label: 'Chrome' },
                          { id: 'samsung', label: 'Samsung Internet' },
                          { id: 'edge', label: 'Edge / Brave' },
                        ] as const
                      ).map((browser) => (
                        <MaloxieButton
                          key={browser.id}
                          variant={androidMethod === browser.id ? 'primary' : 'subtle'}
                          size="xs"
                          onClick={() => setAndroidMethod(browser.id)}
                        >
                          {browser.label}
                        </MaloxieButton>
                      ))}
                    </div>
                  </div>

                  {androidMethod === 'chrome' && (
                    <ol className="space-y-1.5 rounded-2xl bg-[#F7F6FC] border border-[#261A66]/10 p-3.5 list-decimal list-inside">
                      <li>
                        Open Maloxie directly in <strong className="text-[#261A66]">Chrome for Android</strong> (outside embedded previews).
                      </li>
                      <li>
                        Tap the <strong className="text-[#261A66]">⋮ three-dot menu</strong> in the top-right corner.
                      </li>
                      <li>
                        Tap <strong className="text-[#261A66]">Install app</strong> or{' '}
                        <strong className="text-[#261A66]">Add to Home screen</strong> → <strong className="text-[#261A66]">Install</strong>.
                      </li>
                    </ol>
                  )}

                  {androidMethod === 'samsung' && (
                    <ol className="space-y-1.5 rounded-2xl bg-[#F7F6FC] border border-[#261A66]/10 p-3.5 list-decimal list-inside">
                      <li>
                        Open Maloxie in <strong className="text-[#261A66]">Samsung Internet</strong>.
                      </li>
                      <li>
                        Tap the <strong className="text-[#261A66]">≡ Menu</strong> icon in the bottom-right bar (or the download arrow in the URL bar).
                      </li>
                      <li>
                        Choose <strong className="text-[#261A66]">Add page to</strong> → <strong className="text-[#261A66]">Home screen</strong> or <strong className="text-[#261A66]">Install</strong>.
                      </li>
                    </ol>
                  )}

                  {androidMethod === 'edge' && (
                    <ol className="space-y-1.5 rounded-2xl bg-[#F7F6FC] border border-[#261A66]/10 p-3.5 list-decimal list-inside">
                      <li>
                        Open Maloxie in <strong className="text-[#261A66]">Microsoft Edge</strong> or <strong className="text-[#261A66]">Brave</strong> on Android.
                      </li>
                      <li>
                        Tap the bottom <strong className="text-[#261A66]">⋯ / ⋮ menu</strong>.
                      </li>
                      <li>
                        Select <strong className="text-[#261A66]">Add to phone</strong> / <strong className="text-[#261A66]">Install app</strong> to launch offline from your app drawer.
                      </li>
                    </ol>
                  )}

                  {/* Standalone Link Actions for Android / Preview Environments */}
                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    {isInIframe && appUrl && (
                      <a
                        href={appUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[2.15rem] px-3.5 rounded-full border border-[#261A66]/15 bg-[#F7F6FC] text-xs font-semibold text-[#261A66] hover:border-[#EF5F18]/50 hover:text-[#EF5F18] transition-colors"
                      >
                        <HugeiconsIcon icon={LinkSquare02Icon} size={13} />
                        <span>{t.pwa.openInBrowserTab}</span>
                      </a>
                    )}
                    <MaloxieButton
                      variant="subtle"
                      size="sm"
                      onClick={() => void handleCopyUrl()}
                      className={isInIframe ? '' : 'w-full'}
                    >
                      <HugeiconsIcon
                        icon={copiedUrl ? CheckmarkCircle02Icon : Copy01Icon}
                        size={13}
                      />
                      <span>{copiedUrl ? t.pwa.linkCopied : t.pwa.copyLink}</span>
                    </MaloxieButton>
                  </div>
                </div>
              )}

              {selectedTab === 'ios' && (
                <ol className="space-y-2 rounded-2xl bg-[#F7F6FC] border border-[#261A66]/10 p-3.5 text-xs text-[#5B528C] leading-relaxed list-decimal list-inside">
                  <li>
                    Open Maloxie in <strong className="text-[#261A66]">Safari</strong> (outside any embedded preview).
                  </li>
                  <li>
                    Tap the <strong className="text-[#261A66]">Share</strong> button in Safari&apos;s toolbar.
                  </li>
                  <li>
                    Scroll down and tap <strong className="text-[#261A66]">Add to Home Screen</strong>.
                  </li>
                </ol>
              )}

              {selectedTab === 'desktop' && (
                <div className="space-y-3 text-xs text-[#5B528C] leading-relaxed">
                  {isInstallable && (
                    <MaloxieButton
                      variant="primary"
                      size="sm"
                      onClick={() => void handleDirectPrompt()}
                      className="w-full"
                    >
                      <HugeiconsIcon icon={Download04Icon} size={14} />
                      <span>{t.pwa.installDesktopApp}</span>
                    </MaloxieButton>
                  )}
                  <ol className="space-y-2 rounded-2xl bg-[#F7F6FC] border border-[#261A66]/10 p-3.5 list-decimal list-inside">
                    <li>
                      Open the standalone app tab in <strong className="text-[#261A66]">Chrome</strong> or{' '}
                      <strong className="text-[#261A66]">Edge</strong>.
                    </li>
                    <li>
                      Click the <strong className="text-[#261A66]">Install Maloxie</strong> icon on the right side of your address bar.
                    </li>
                    <li>
                      Confirm <strong className="text-[#261A66]">Install</strong> for a dedicated offline training window.
                    </li>
                  </ol>
                </div>
              )}

              <MaloxieButton
                variant="secondary"
                size="sm"
                onClick={() => setShowGuide(false)}
                className="w-full"
              >
                {t.pwa.done}
              </MaloxieButton>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <MaloxieButton
        variant={isInstallable ? 'secondary' : 'subtle'}
        size={size}
        onClick={() => void handleClick()}
        title="Install Maloxie on Android, iPhone, or Desktop for offline gym access"
      >
        <HugeiconsIcon icon={Download04Icon} size={13} />
        <span>{isAndroid ? t.pwa.installAndroid : t.pwa.installApp}</span>
      </MaloxieButton>
      {guideModal}
    </>
  );
};

export default PWAInstallButton;
