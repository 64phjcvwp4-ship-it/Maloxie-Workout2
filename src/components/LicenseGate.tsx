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
import { createPortal } from 'react-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Key01Icon,
  LinkSquare02Icon,
  Mail01Icon,
} from '@hugeicons/core-free-icons';
import HoloMosaic from './HoloMosaic';
import { MaloxieButton } from './ui/MaloxieButton';
import { OfflineIndicator } from './ui/OfflineIndicator';

const LEGACY_LICENSE_STORAGE_KEY = 'maloxie_gumroad_license_v1';
const LICENSE_STORAGE_KEY = 'maloxie_monthly_license_v2';
const SUPPORT_EMAIL = 'maloxieforge@gmail.com';
const RECHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
const OFFLINE_GRACE_MS = 3 * 24 * 60 * 60 * 1000; // 3-day brief offline grace period

export interface MonthlyPlanOption {
  id: string;
  name: string;
  priceLabel: string;
  subtitle: string;
  checkoutUrl: string;
  featured?: boolean;
}

export const MONTHLY_SUBSCRIPTION_PLANS: readonly MonthlyPlanOption[] = [
  {
    id: 'workout',
    name: 'Maloxie Workout',
    priceLabel: '$3.33/mo',
    subtitle: 'Full workout log, progress analytics & cloud sync',
    checkoutUrl: 'https://mullerman4.gumroad.com/l/knjlyz?wanted=true',
  },
  {
    id: 'all-5',
    name: 'All 5 Apps Monthly',
    priceLabel: '$13/mo',
    subtitle: 'Maloxie Workout plus all 4 companion apps',
    checkoutUrl: 'https://mullerman4.gumroad.com/l/nigvod?wanted=true',
    featured: true,
  },
  {
    id: 'all-access',
    name: 'All-Access Monthly',
    priceLabel: '$20/mo',
    subtitle: 'All 5 apps + Forge included in one plan',
    checkoutUrl: 'https://mullerman4.gumroad.com/l/ggelx?wanted=true',
  },
];

export interface StoredLicense {
  licenseKey: string;
  planName: string;
  priceLabel?: string;
  lastChecked: number;
  cancelledButActive?: boolean;
}

interface LicenseContextValue {
  license: StoredLicense | null;
  isDemoMode: boolean;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
  openSubscriptionModal: () => void;
  switchLicenseKey: () => void;
}

const LicenseContext = createContext<LicenseContextValue | undefined>(undefined);

export function useLicense(): LicenseContextValue {
  const ctx = useContext(LicenseContext);
  if (!ctx) {
    throw new Error('useLicense must be used within LicenseGate');
  }
  return ctx;
}

function purgeLegacyStoredLicense(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LEGACY_LICENSE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function readStoredLicense(): StoredLicense | null {
  if (typeof window === 'undefined') return null;
  purgeLegacyStoredLicense();
  try {
    const raw = window.localStorage.getItem(LICENSE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredLicense>;
    if (
      typeof parsed.licenseKey !== 'string' ||
      !parsed.licenseKey.trim() ||
      typeof parsed.planName !== 'string' ||
      typeof parsed.lastChecked !== 'number' ||
      !Number.isFinite(parsed.lastChecked)
    ) {
      return null;
    }
    return {
      licenseKey: parsed.licenseKey.trim(),
      planName: parsed.planName,
      priceLabel: typeof parsed.priceLabel === 'string' ? parsed.priceLabel : undefined,
      lastChecked: parsed.lastChecked,
      cancelledButActive: Boolean(parsed.cancelledButActive),
    };
  } catch {
    return null;
  }
}

function saveStoredLicense(record: StoredLicense): void {
  if (typeof window === 'undefined') return;
  purgeLegacyStoredLicense();
  try {
    window.localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors
  }
}

function clearStoredLicense(): void {
  if (typeof window === 'undefined') return;
  purgeLegacyStoredLicense();
  try {
    window.localStorage.removeItem(LICENSE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function isWithinOfflineGrace(lastChecked: number): boolean {
  const age = Date.now() - lastChecked;
  return age >= -60_000 && age <= OFFLINE_GRACE_MS;
}

function formatLastChecked(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return 'Recently';
  }
}

type VerifyOutcome =
  | {
      kind: 'valid';
      planName: string;
      priceLabel?: string;
      cancelledButActive: boolean;
    }
  | {
      kind: 'invalid';
      reason: string;
    }
  | {
      kind: 'unreachable';
      reason: string;
    };

async function requestLicenseVerification(licenseKey: string): Promise<VerifyOutcome> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      kind: 'unreachable',
      reason:
        'You appear to be offline. Please reconnect to verify your monthly subscription.',
    };
  }

  try {
    const res = await fetch('/api/verify-license', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ licenseKey }),
    });

    if (res.status === 503 || res.status >= 500) {
      const data = (await res.json().catch(() => null)) as { reason?: string } | null;
      return {
        kind: 'unreachable',
        reason:
          data?.reason ||
          'Unable to reach subscription verification right now. Please try again shortly.',
      };
    }

    const data = (await res.json().catch(() => null)) as {
      valid?: boolean;
      planName?: string;
      priceLabel?: string;
      cancelledButActive?: boolean;
      reason?: string;
    } | null;

    if (res.ok && data?.valid === true && typeof data.planName === 'string') {
      return {
        kind: 'valid',
        planName: data.planName,
        priceLabel: typeof data.priceLabel === 'string' ? data.priceLabel : undefined,
        cancelledButActive: Boolean(data.cancelledButActive),
      };
    }

    return {
      kind: 'invalid',
      reason:
        data?.reason ||
        'No active monthly subscription found for this key. Please double-check your Gumroad receipt email.',
    };
  } catch {
    return {
      kind: 'unreachable',
      reason:
        'Could not reach the verification server. Please check your connection and try again.',
    };
  }
}

export const LicenseGate: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stored, setStored] = useState<StoredLicense | null>(() => readStoredLicense());
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    const initial = readStoredLicense();
    return Boolean(initial && isWithinOfflineGrace(initial.lastChecked));
  });
  const [checkingStartup, setCheckingStartup] = useState<boolean>(() => {
    const initial = readStoredLicense();
    return Boolean(initial && !isWithinOfflineGrace(initial.lastChecked));
  });
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [manageModalOpen, setManageModalOpen] = useState(false);

  const [inputKey, setInputKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lockError, setLockError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const verifyingRef = useRef(false);

  const lockWithReason = useCallback((reason: string | null) => {
    clearStoredLicense();
    setStored(null);
    setUnlocked(false);
    setIsDemoMode(false);
    setManageModalOpen(false);
    setCheckingStartup(false);
    setLockError(reason);
  }, []);

  const switchLicenseKey = useCallback(() => {
    clearStoredLicense();
    setStored(null);
    setUnlocked(false);
    setIsDemoMode(false);
    setManageModalOpen(false);
    setCheckingStartup(false);
    setInputKey('');
    setLockError(null);
  }, []);

  const enterDemoMode = useCallback(() => {
    setManageModalOpen(false);
    setLockError(null);
    setIsDemoMode(true);
  }, []);

  const exitDemoMode = useCallback(() => {
    setManageModalOpen(false);
    setIsDemoMode(false);
    setLockError(null);
  }, []);

  const openSubscriptionModal = useCallback(() => {
    setManageModalOpen(true);
  }, []);

  const silentRecheck = useCallback(
    async (record: StoredLicense) => {
      if (verifyingRef.current) return;
      verifyingRef.current = true;
      try {
        const withinGrace = isWithinOfflineGrace(record.lastChecked);
        const outcome = await requestLicenseVerification(record.licenseKey);

        if (outcome.kind === 'valid') {
          const nextRecord: StoredLicense = {
            licenseKey: record.licenseKey,
            planName: outcome.planName,
            priceLabel: outcome.priceLabel,
            lastChecked: Date.now(),
            cancelledButActive: outcome.cancelledButActive,
          };
          saveStoredLicense(nextRecord);
          setStored(nextRecord);
          setUnlocked(true);
          setCheckingStartup(false);
          setLockError(null);
        } else if (outcome.kind === 'invalid') {
          lockWithReason(outcome.reason);
        } else if (withinGrace) {
          setUnlocked(true);
          setCheckingStartup(false);
        } else {
          setUnlocked(false);
          setCheckingStartup(false);
          setLockError(
            'Your offline verification grace period has expired. Please reconnect to verify your active monthly subscription.'
          );
        }
      } finally {
        verifyingRef.current = false;
      }
    },
    [lockWithReason]
  );

  // Purge legacy cached key and run silent verification on startup
  useEffect(() => {
    purgeLegacyStoredLicense();
    const current = readStoredLicense();
    if (!current) {
      setUnlocked(false);
      setCheckingStartup(false);
      return;
    }

    setStored(current);
    const withinGrace = isWithinOfflineGrace(current.lastChecked);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (withinGrace) {
        setUnlocked(true);
        setCheckingStartup(false);
      } else {
        setUnlocked(false);
        setCheckingStartup(false);
        setLockError(
          'Your offline verification grace period has expired. Please reconnect to verify your active monthly subscription.'
        );
      }
      return;
    }

    void silentRecheck(current);
  }, [silentRecheck]);

  // Silent re-check every 24 hours while online, and immediately when coming back online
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

  // Close Manage Subscription modal on Escape
  useEffect(() => {
    if (!manageModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setManageModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [manageModalOpen]);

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
      const outcome = await requestLicenseVerification(trimmed);
      if (outcome.kind === 'valid') {
        const nextRecord: StoredLicense = {
          licenseKey: trimmed,
          planName: outcome.planName,
          priceLabel: outcome.priceLabel,
          lastChecked: Date.now(),
          cancelledButActive: outcome.cancelledButActive,
        };
        saveStoredLicense(nextRecord);
        setStored(nextRecord);
        setUnlocked(true);
        setIsDemoMode(false);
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
      license: isDemoMode ? null : stored,
      isDemoMode,
      enterDemoMode,
      exitDemoMode,
      openSubscriptionModal,
      switchLicenseKey,
    }),
    [enterDemoMode, exitDemoMode, isDemoMode, openSubscriptionModal, stored, switchLicenseKey]
  );

  if (isDemoMode || (unlocked && stored)) {
    return (
      <LicenseContext.Provider value={contextValue}>
        {children}
        {manageModalOpen &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="manage-subscription-title"
              className="fixed inset-0 z-[100] flex items-center justify-center bg-[#261A66]/35 backdrop-blur-[3px] p-4"
              onClick={() => setManageModalOpen(false)}
            >
              <div
                className="w-full max-w-lg maloxie-block p-6 sm:p-7 space-y-5 max-h-[90dvh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h2
                      id="manage-subscription-title"
                      className="text-xl font-display font-bold tracking-[-0.025em] text-[#261A66]"
                    >
                      Manage Subscription
                    </h2>
                    <p className="text-xs text-[#5B528C]">
                      View your active monthly plan, switch license keys, or upgrade.
                    </p>
                  </div>
                  <MaloxieButton
                    variant="subtle"
                    size="xs"
                    onClick={() => setManageModalOpen(false)}
                  >
                    Close
                  </MaloxieButton>
                </div>

                {stored && !isDemoMode && (
                  <div className="rounded-xl border border-[#261A66]/12 bg-[#F7F6FC] p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium text-[#5B528C]">Current Plan</p>
                        <p className="text-sm font-display font-bold text-[#261A66]">
                          {stored.planName}
                          {stored.priceLabel ? ` · ${stored.priceLabel}` : ''}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#261A66]">
                        <HugeiconsIcon
                          icon={CheckmarkCircle02Icon}
                          size={14}
                          className="text-[#EF5F18]"
                        />
                        <span>
                          {stored.cancelledButActive ? 'Cancelled (Active)' : 'Active'}
                        </span>
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5B528C]">
                      Last verified: {formatLastChecked(stored.lastChecked)}
                    </p>
                    {stored.cancelledButActive && (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900 leading-relaxed">
                        Your subscription is cancelled. Access stays open through the end of your
                        current paid period — resubscribe below anytime to keep saving workouts.
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#261A66]">Monthly Plans</p>
                  <div className="grid grid-cols-1 gap-2">
                    {MONTHLY_SUBSCRIPTION_PLANS.map((plan) => {
                      const isCurrent = !isDemoMode && stored?.planName === plan.name;
                      return (
                        <a
                          key={plan.id}
                          href={plan.checkoutUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`group flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                            plan.featured
                              ? 'border-[#EF5F18]/45 bg-[#FFF7F3] hover:bg-[#FFEEE5]'
                              : 'border-[#261A66]/12 bg-white hover:bg-[#F7F6FC]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-display font-semibold text-[#261A66]">
                              {plan.name}{' '}
                              <span className="font-mono text-xs font-bold text-[#C84608]">
                                {plan.priceLabel}
                              </span>
                            </p>
                            <p className="text-[11px] text-[#5B528C] leading-snug">
                              {plan.subtitle}
                            </p>
                          </div>
                          <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[#261A66] group-hover:text-[#C84608]">
                            <span>{isCurrent ? 'Manage' : 'Subscribe'}</span>
                            <HugeiconsIcon icon={LinkSquare02Icon} size={13} />
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#261A66]/[0.1] flex flex-wrap items-center justify-between gap-3">
                  <MaloxieButton
                    variant="secondary"
                    size="sm"
                    onClick={switchLicenseKey}
                    data-testid="switch-license-key-btn"
                  >
                    <HugeiconsIcon icon={Key01Icon} size={14} />
                    <span>Switch License Key</span>
                  </MaloxieButton>

                  <div className="flex items-center gap-2 text-xs">
                    <a
                      href={`mailto:${SUPPORT_EMAIL}?subject=Maloxie%20Subscription%20Support`}
                      className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#261A66] hover:text-[#C84608]"
                    >
                      <HugeiconsIcon icon={Mail01Icon} size={13} className="text-[#EF5F18]" />
                      <span>{SUPPORT_EMAIL}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopySupport()}
                      className="text-[11px] text-[#5B528C] hover:text-[#261A66] underline underline-offset-4 cursor-pointer"
                    >
                      {copiedEmail ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            document.body
          )}
      </LicenseContext.Provider>
    );
  }

  return (
    <div
      aria-label="Maloxie Monthly Subscription Access"
      className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#FFFFFF] text-[#261A66] flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12"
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

      <div className="relative z-10 w-full max-w-2xl maloxie-block p-6 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="inline-flex items-center gap-2.5">
            <span aria-hidden="true" className="maloxie-logo-mark h-7 w-8 shrink-0" />
            <span className="font-display text-2xl font-bold tracking-[-0.035em] text-[#261A66]">
              Maloxie Workout
            </span>
          </div>

          <div className="space-y-1.5 max-w-lg">
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-[-0.025em] text-[#261A66]">
              {checkingStartup
                ? 'Checking your subscription...'
                : 'Active Monthly Subscription Required'}
            </h1>
            <p className="text-sm text-[#5B528C] leading-relaxed text-balance">
              {checkingStartup
                ? 'Confirming your saved monthly subscription with Gumroad.'
                : 'Enter the license key from your monthly Gumroad receipt to save workouts and sync across devices, or explore free Demo Mode with sample data.'}
            </p>
          </div>
        </div>

        {checkingStartup ? (
          <div className="flex justify-center py-6">
            <span
              aria-hidden="true"
              className="h-7 w-7 rounded-full border-2 border-[#261A66]/20 border-t-[#EF5F18] animate-spin"
            />
          </div>
        ) : (
          <>
            {/* Monthly Subscription Plans */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MONTHLY_SUBSCRIPTION_PLANS.map((plan) => (
                <a
                  key={plan.id}
                  href={plan.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex flex-col justify-between gap-3 rounded-xl border p-4 text-left transition-colors ${
                    plan.featured
                      ? 'border-[#EF5F18]/50 bg-[#FFF7F3] hover:bg-[#FFEEE5]'
                      : 'border-[#261A66]/12 bg-white/95 hover:bg-[#F7F6FC]'
                  }`}
                >
                  <div className="space-y-1">
                    <p className="text-xs font-display font-semibold text-[#261A66]">
                      {plan.name}
                    </p>
                    <p className="text-lg font-display font-bold tracking-tight text-[#C84608] tabular-nums">
                      {plan.priceLabel}
                    </p>
                    <p className="text-[11px] text-[#5B528C] leading-snug">
                      {plan.subtitle}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#261A66] group-hover:text-[#C84608]">
                    <span>Subscribe</span>
                    <HugeiconsIcon icon={LinkSquare02Icon} size={12} />
                  </span>
                </a>
              ))}
            </div>

            {/* License Key Form */}
            <form onSubmit={handleUnlockSubmit} className="space-y-3.5 pt-2">
              <div className="space-y-1.5 text-left">
                <label
                  htmlFor="maloxie-license-input"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#261A66]"
                >
                  <HugeiconsIcon icon={Key01Icon} size={14} className="text-[#EF5F18]" />
                  <span>License Key</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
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
                    className="maloxie-input flex-1 px-3.5 py-2.5 text-sm font-mono tracking-tight"
                  />
                  <MaloxieButton
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={submitting}
                    data-testid="unlock-app-btn"
                    className="justify-center shrink-0 sm:min-w-[120px]"
                  >
                    {submitting ? 'Checking...' : 'Unlock'}
                  </MaloxieButton>
                </div>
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
            </form>

            {/* Free Demo Mode */}
            <div className="pt-3 border-t border-[#261A66]/[0.1] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-center sm:text-left">
                <p className="text-xs font-semibold text-[#261A66]">Want to look around first?</p>
                <p className="text-[11px] text-[#5B528C]">
                  Try Demo Mode free with sample workouts (changes are not saved).
                </p>
              </div>
              <MaloxieButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={enterDemoMode}
                data-testid="enter-demo-btn"
                className="shrink-0"
              >
                <span>Try Free Demo Mode</span>
                <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
              </MaloxieButton>
            </div>
          </>
        )}

        <div className="pt-3 border-t border-[#261A66]/[0.08] flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-center text-xs">
          <span className="text-[#5B528C]">Need help with your subscription?</span>
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=Maloxie%20Subscription%20Support`}
            className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#261A66] hover:text-[#C84608] transition-colors"
          >
            <HugeiconsIcon icon={Mail01Icon} size={13} className="text-[#EF5F18]" />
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

      <OfflineIndicator />
    </div>
  );
};

export default LicenseGate;
