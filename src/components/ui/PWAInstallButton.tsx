import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download04Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { MaloxieButton } from './MaloxieButton';

interface PWAInstallButtonProps {
  size?: 'xs' | 'sm';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ size = 'xs' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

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

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const guideModal =
    showGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#08080A]/90 p-4"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl border border-white/12 bg-[#121218] p-6 shadow-2xl space-y-4 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#F4B86A]">
                  {isIOS ? 'iPhone & iPad Safari' : 'Offline App Mode'}
                </p>
                <h3 id="pwa-install-title" className="text-lg font-display font-semibold text-white mt-1">
                  Add Maloxie to Home Screen
                </h3>
              </div>

              {isIOS ? (
                <ol className="space-y-2 text-xs text-zinc-300 leading-relaxed list-decimal list-inside">
                  <li>
                    Open Maloxie in <strong className="text-white">Safari</strong> (outside any embedded preview).
                  </li>
                  <li>
                    Tap the <strong className="text-white">Share</strong> button in Safari&apos;s toolbar.
                  </li>
                  <li>
                    Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
                  </li>
                </ol>
              ) : (
                <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
                  <ol className="space-y-2 list-decimal list-inside">
                    <li>
                      Open the standalone app tab in <strong className="text-white">Chrome</strong>,{' '}
                      <strong className="text-white">Edge</strong>, or your mobile browser.
                    </li>
                    <li>
                      On <strong className="text-white">Android</strong>, tap the{' '}
                      <strong className="text-white">⋮ menu</strong> →{' '}
                      <strong className="text-white">Add to Home screen</strong> (or{' '}
                      <strong className="text-white">Install app</strong>).
                    </li>
                    <li>
                      On <strong className="text-white">Desktop</strong>, click the{' '}
                      <strong className="text-white">Install</strong> icon in the address bar.
                    </li>
                    <li>
                      On <strong className="text-white">iPhone / iPad</strong>, tap{' '}
                      <strong className="text-white">Share</strong> →{' '}
                      <strong className="text-white">Add to Home Screen</strong> in Safari.
                    </li>
                  </ol>
                </div>
              )}

              <MaloxieButton
                variant="primary"
                size="sm"
                onClick={() => setShowGuide(false)}
                className="w-full"
              >
                Got it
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
        title="Add Maloxie to your home screen for offline gym access"
      >
        <HugeiconsIcon icon={Download04Icon} size={13} />
        <span>Install App</span>
      </MaloxieButton>
      {guideModal}
    </>
  );
};

export default PWAInstallButton;
