import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  CheckmarkCircle02Icon,
  Key01Icon,
  Mail01Icon,
} from '@hugeicons/core-free-icons';
import HoloMosaic from './HoloMosaic';
import { MaloxieButton } from './ui/MaloxieButton';
import { OfflineIndicator } from './ui/OfflineIndicator';

const LICENSE_STORAGE_KEY = 'maloxie_gumroad_license_v1';
const SUPPORT_EMAIL = 'maloxieforge@gmail.com';
const RECHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
const OFFLINE_GRACE_MS = 7 * 24 * 60 * 60 * 1000;

export interface StoredLicense {
  licenseKey: string;
  planName: string;
  isSubscription: boolean;
  lastVerifiedAt: number;
}

interface LicenseContextValue {
  license: StoredLicense | null;
  manageLicense: () => void;
}

const LicenseContext = createContext<LicenseContextValue | undefined>(undefined);

export function useLicense(): LicenseContextValue {
  const ctx = useContext(LicenseContext);
  if (!ctx) {
    throw new Error('useLicense must be used within LicenseGate');
  }
  return ctx;
}

function readStoredLicense(): StoredLicense | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LICENSE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredLicense>;
    if (
      typeof parsed.licenseKey !== 'string' ||
      !parsed.licenseKey.trim() ||
      typeof parsed.planName !== 'string' ||
      typeof parsed.isSubscription !== 'boolean' ||
      typeof parsed.lastVerifiedAt !== 'number' ||
      !Number.isFinite(parsed.lastVerifiedAt)
    ) {
      return null;
    }
    return {
      licenseKey: parsed.licenseKey.trim(),
      planName: parsed.planName,
      isSubscription: parsed.isSubscription,
      lastVerifiedAt: parsed.lastVerifiedAt,
    };
  } catch {
    return null;
  }
}

function saveStoredLicense(record: StoredLicense): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors
  }
}

function clearStoredLicense(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LICENSE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function isWithinOfflineGrace(lastVerifiedAt: number): boolean {
  const age = Date.now() - lastVerifiedAt;
  return age >= -60_000 && age <= OFFLINE_GRACE_MS;
}

type VerifyOutcome =
  | {
      kind: 'valid';
      planName: string;
      isSubscription: boolean;
    }
  | {
      kind: 'invalid';
      reason: string;
    }
  | {
      kind: 'unreachable';
      reason: string;
    };

async function requestLicenseVerification(
  licenseKey: string,
  isActivation: boolean
): Promise<VerifyOutcome> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      kind: 'unreachable',
      reason:
        'You appear to be offline. Please reconnect to the internet to verify your license key.',
    };
  }

  try {
    const res = await fetch('/api/verify-license', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ licenseKey, isActivation }),
    });

    if (res.status === 503 || res.status >= 500) {
      const data = (await res.json().catch(() => null)) as { reason?: string } | null;
      return {
        kind: 'unreachable',
        reason:
          data?.reason ||
          'Unable to reach license verification right now. Please try again shortly.',
      };
    }

    const data = (await res.json().catch(() => null)) as {
      valid?: boolean;
      planName?: string;
      isSubscription?: boolean;
      reason?: string;
    } | null;

    if (res.ok && data?.valid === true && typeof data.planName === 'string') {
      return {
        kind: 'valid',
        planName: data.planName,
        isSubscription: Boolean(data.isSubscription),
      };
    }

    return {
      kind: 'invalid',
      reason:
        data?.reason ||
        'Invalid license key. Please double-check the key from your Gumroad receipt email.',
    };
  } catch {
    return {
      kind: 'unreachable',
      reason:
        'Could not reach the license verification server. Please check your connection and try again.',
    };
  }
}

export const LicenseGate: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stored, setStored] = useState<StoredLicense | null>(() => readStoredLicense());
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    const initial = readStoredLicense();
    return Boolean(initial && isWithinOfflineGrace(initial.lastVerifiedAt));
  });
  const [checkingStartup, setCheckingStartup] = useState<boolean>(() => {
    const initial = readStoredLicense();
    return Boolean(initial && !isWithinOfflineGrace(initial.lastVerifiedAt));
  });

  const [inputKey, setInputKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lockError, setLockError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const verifyingRef = useRef(false);

  const lockWithReason = useCallback((reason: string | null) => {
    clearStoredLicense();
    setStored(null);
    setUnlocked(false);
    setCheckingStartup(false);
    setLockError(reason);
  }, []);

  const manageLicense = useCallback(() => {
    clearStoredLicense();
    setStored(null);
    setUnlocked(false);
    setCheckingStartup(false);
    setInputKey('');
    setLockError(null);
  }, []);

  const silentRecheck = useCallback(
    async (record: StoredLicense) => {
      if (verifyingRef.current) return;
      verifyingRef.current = true;
      try {
        const withinGrace = isWithinOfflineGrace(record.lastVerifiedAt);
        const outcome = await requestLicenseVerification(record.licenseKey, false);

        if (outcome.kind === 'valid') {
          const nextRecord: StoredLicense = {
            licenseKey: record.licenseKey,
            planName: outcome.planName,
            isSubscription: outcome.isSubscription,
            lastVerifiedAt: Date.now(),
          };
          saveStoredLicense(nextRecord);
          setStored(nextRecord);
          setUnlocked(true);
          setCheckingStartup(false);
          setLockError(null);
        } else if (outcome.kind === 'invalid') {
          lockWithReason(outcome.reason);
        } else {
          if (withinGrace) {
            setUnlocked(true);
            setCheckingStartup(false);
          } else {
            setUnlocked(false);
            setCheckingStartup(false);
            setLockError(
              'Your offline verification period (7 days) has expired. Please reconnect to the internet to verify your license.'
            );
          }
        }
      } finally {
        verifyingRef.current = false;
      }
    },
    [lockWithReason]
  );

  // Silent re-check on startup
  useEffect(() => {
    const current = readStoredLicense();
    if (!current) {
      setUnlocked(false);
      setCheckingStartup(false);
      return;
    }

    setStored(current);
    const withinGrace = isWithinOfflineGrace(current.lastVerifiedAt);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (withinGrace) {
        setUnlocked(true);
        setCheckingStartup(false);
      } else {
        setUnlocked(false);
        setCheckingStartup(false);
        setLockError(
          'Your offline verification period (7 days) has expired. Please reconnect to the internet to verify your license.'
        );
      }
      return;
    }

    void silentRecheck(current);
  }, [silentRecheck]);

  // Silent re-check every 24 hours while online, and when coming back online
  useEffect(() => {
    if (!stored) return;

    const intervalId = window.setInterval(() => {
      if (navigator.onLine) {
        const latest = readStoredLicense();
        if (latest) {
          void silentRecheck(latest);
        }
      }
    }, RECHECK_INTERVAL_MS);

    const handleOnline = () => {
      const latest = readStoredLicense();
      if (latest) {
        void silentRecheck(latest);
      }
    };

    window.addEventListener('online', handleOnline);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
    };
  }, [silentRecheck, stored]);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputKey.trim();
    if (!trimmed) {
      setLockError('Please enter the license key from your Gumroad receipt email.');
      return;
    }

    setSubmitting(true);
    setLockError(null);

    try {
      const outcome = await requestLicenseVerification(trimmed, true);
      if (outcome.kind === 'valid') {
        const nextRecord: StoredLicense = {
          licenseKey: trimmed,
          planName: outcome.planName,
          isSubscription: outcome.isSubscription,
          lastVerifiedAt: Date.now(),
        };
        saveStoredLicense(nextRecord);
        setStored(nextRecord);
        setUnlocked(true);
        setCheckingStartup(false);
        setInputKey('');
        setLockError(null);
      } else {
        setLockError(outcome.reason);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySupport = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const contextValue = useMemo<LicenseContextValue>(
    () => ({
      license: stored,
      manageLicense,
    }),
    [manageLicense, stored]
  );

  if (unlocked && stored) {
    return <LicenseContext.Provider value={contextValue}>{children}</LicenseContext.Provider>;
  }

  return (
    <div
      aria-label="Maloxie License Verification"
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#FFFFFF] text-[#261A66] flex items-center justify-center px-5 py-10"
    >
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

      <div className="relative z-10 w-full max-w-md maloxie-block p-7 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="inline-flex items-center gap-2.5">
            <span aria-hidden="true" className="maloxie-logo-mark h-7 w-8 shrink-0" />
            <span className="font-display text-2xl font-bold tracking-[-0.035em] text-[#261A66]">
              Maloxie
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-display font-bold tracking-[-0.025em] text-[#261A66]">
              {checkingStartup ? 'Checking your license...' : 'Enter Your License Key'}
            </h1>
            <p className="text-sm text-[#5B528C] leading-relaxed text-balance">
              {checkingStartup
                ? 'Please wait while we confirm your saved Maloxie license.'
                : 'Paste the license key from your Gumroad receipt email to unlock Maloxie.'}
            </p>
          </div>
        </div>

        {checkingStartup ? (
          <div className="flex justify-center py-4">
            <span
              aria-hidden="true"
              className="h-7 w-7 rounded-full border-2 border-[#261A66]/20 border-t-[#EF5F18] animate-spin"
            />
          </div>
        ) : (
          <form onSubmit={handleUnlockSubmit} className="space-y-4">
            <div className="space-y-1.5 text-left">
              <label
                htmlFor="maloxie-license-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#261A66]"
              >
                <HugeiconsIcon icon={Key01Icon} size={14} className="text-[#EF5F18]" />
                <span>Gumroad License Key</span>
              </label>
              <input
                id="maloxie-license-input"
                data-testid="license-key-input"
                type="text"
                value={inputKey}
                onChange={(e) => {
                  setInputKey(e.target.value);
                  if (lockError) setLockError(null);
                }}
                placeholder="XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                disabled={submitting}
                className="maloxie-input w-full px-3.5 py-3 text-sm font-mono tracking-tight"
              />
            </div>

            {lockError && (
              <div
                role="alert"
                data-testid="license-error-msg"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 leading-relaxed"
              >
                {lockError}
              </div>
            )}

            <MaloxieButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              data-testid="unlock-app-btn"
              className="w-full justify-center"
            >
              {submitting ? 'Unlocking...' : 'Unlock App'}
            </MaloxieButton>
          </form>
        )}

        <div className="pt-4 border-t border-[#261A66]/[0.1] flex flex-col items-center gap-2 text-center">
          <p className="text-xs text-[#5B528C]">Need help with your license?</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=Maloxie%20License%20Support`}
              className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#261A66] hover:text-[#C84608] transition-colors"
            >
              <HugeiconsIcon icon={Mail01Icon} size={14} className="text-[#EF5F18]" />
              <span>{SUPPORT_EMAIL}</span>
            </a>
            <button
              type="button"
              onClick={() => void handleCopySupport()}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5B528C] hover:text-[#261A66] underline underline-offset-4 cursor-pointer"
            >
              {copiedEmail && <HugeiconsIcon icon={CheckmarkCircle02Icon} size={12} />}
              <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>

      <OfflineIndicator />
    </div>
  );
};

export default LicenseGate;
