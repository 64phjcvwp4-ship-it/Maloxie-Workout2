import { auth } from '../lib/firebase';
import {
  getNotificationPermission,
  loadHabitReminders,
  requestNotificationPermission,
  type HabitReminder,
} from './notifications';

export type WebPushStatus =
  | 'unsupported'
  | 'ios-install-required'
  | 'permission-needed'
  | 'blocked'
  | 'inactive'
  | 'active';

export const WEB_PUSH_STATUS_EVENT = 'maloxie:web-push-status';
const PUSH_PREF_KEY = 'maloxie_web_push_opt_in_v1';

interface InMemoryPushSession {
  subscriptionId: string;
  token: string;
  publicKey: string;
  endpoint: string;
}

// Keep push auth credentials strictly in JS memory; reload recovers them from PushManager + /api/push/subscribe.
let memorySession: InMemoryPushSession | null = null;
let lastSyncHash = '';

function notifyStatusChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(WEB_PUSH_STATUS_EVENT));
  }
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function isIOSOutsideStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(ua);
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return isIOS && !isStandalone;
}

function getPushOptInPreference(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(PUSH_PREF_KEY) !== 'false';
  } catch {
    return true;
  }
}

function setPushOptInPreference(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PUSH_PREF_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota issues
  }
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function uint8ArrayEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.byteLength !== b.byteLength) return false;
  for (let i = 0; i < a.byteLength; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

async function getFirebaseIdTokenHeader(): Promise<Record<string, string>> {
  try {
    const current = auth.currentUser;
    if (!current) return {};
    const idToken = await current.getIdToken();
    return idToken ? { 'X-Firebase-Auth': idToken } : {};
  } catch {
    return {};
  }
}

function getLocalTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

async function fetchServerVapidPublicKey(): Promise<string | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const res = await fetch('/api/push/vapid-public-key');
    if (!res.ok) return null;
    const data = (await res.json()) as { publicKey?: unknown };
    return typeof data.publicKey === 'string' && data.publicKey.trim()
      ? data.publicKey.trim()
      : null;
  } catch {
    return null;
  }
}

async function getReadyServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing) {
      return await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<ServiceWorkerRegistration | null>((resolve) =>
          window.setTimeout(() => resolve(existing), 3000)
        ),
      ]);
    }
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 3000)),
    ]);
  } catch {
    return null;
  }
}

async function registerSubscriptionWithServer(
  sub: PushSubscription,
  reminders: HabitReminder[],
  publicKey: string
): Promise<boolean> {
  const firebaseHeaders = await getFirebaseIdTokenHeader();
  const res = await fetch('/api/push/subscribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...firebaseHeaders,
    },
    body: JSON.stringify({
      subscription: sub.toJSON(),
      timezone: getLocalTimezone(),
      reminders,
    }),
  });

  if (!res.ok) return false;
  const data = (await res.json()) as {
    subscriptionId?: string;
    token?: string;
    publicKey?: string;
  };
  if (!data.subscriptionId || !data.token) return false;

  memorySession = {
    subscriptionId: data.subscriptionId,
    token: data.token,
    publicKey: data.publicKey || publicKey,
    endpoint: sub.endpoint,
  };
  lastSyncHash = JSON.stringify({ tz: getLocalTimezone(), reminders });
  notifyStatusChanged();
  return true;
}

export async function getWebPushStatus(): Promise<WebPushStatus> {
  if (isIOSOutsideStandalone()) return 'ios-install-required';
  if (!isWebPushSupported()) return 'unsupported';

  const perm = getNotificationPermission();
  if (perm === 'denied') return 'blocked';
  if (perm !== 'granted') return 'permission-needed';

  const reg = await getReadyServiceWorkerRegistration();
  if (!reg?.pushManager) return 'unsupported';

  try {
    const sub = await reg.pushManager.getSubscription();
    if (!sub || !getPushOptInPreference()) return 'inactive';
    return 'active';
  } catch {
    return 'inactive';
  }
}

export async function enableServerPush(
  reminders: HabitReminder[] = loadHabitReminders()
): Promise<{ ok: boolean; status: WebPushStatus; message: string }> {
  if (isIOSOutsideStandalone()) {
    return {
      ok: false,
      status: 'ios-install-required',
      message: 'On iPhone/iPad, tap Share -> Add to Home Screen first to enable background Web Push.',
    };
  }
  if (!isWebPushSupported()) {
    return {
      ok: false,
      status: 'unsupported',
      message: 'Web Push notifications are not supported in this browser.',
    };
  }

  let perm = getNotificationPermission();
  if (perm !== 'granted') {
    perm = await requestNotificationPermission();
  }
  if (perm === 'denied') {
    return {
      ok: false,
      status: 'blocked',
      message: 'Notifications are blocked in browser settings for this site.',
    };
  }
  if (perm !== 'granted') {
    return {
      ok: false,
      status: 'permission-needed',
      message: 'Notification permission is required to enable background push.',
    };
  }

  const reg = await getReadyServiceWorkerRegistration();
  if (!reg?.pushManager) {
    return {
      ok: false,
      status: 'unsupported',
      message: 'Service worker is still initializing. Please try again in a moment.',
    };
  }

  const publicKey = await fetchServerVapidPublicKey();
  if (!publicKey) {
    return {
      ok: false,
      status: 'inactive',
      message: 'Unable to reach Maloxie push server right now.',
    };
  }

  const appServerKey = urlBase64ToUint8Array(publicKey);

  try {
    let sub = await reg.pushManager.getSubscription();
    if (sub?.options?.applicationServerKey) {
      const existingKey = new Uint8Array(sub.options.applicationServerKey);
      if (!uint8ArrayEqual(existingKey, appServerKey)) {
        await sub.unsubscribe().catch(() => false);
        sub = null;
      }
    }

    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: appServerKey,
      });
    }

    setPushOptInPreference(true);
    const saved = await registerSubscriptionWithServer(sub, reminders, publicKey);
    if (!saved) {
      return {
        ok: false,
        status: 'inactive',
        message: 'Could not register push subscription with server.',
      };
    }

    return {
      ok: true,
      status: 'active',
      message:
        'Background Web Push enabled. Reminders and rest timers will now fire even when the browser is closed.',
    };
  } catch (err) {
    return {
      ok: false,
      status: 'inactive',
      message:
        err instanceof Error
          ? `Push setup failed: ${err.message}`
          : 'Push setup is unavailable in this browser context.',
    };
  }
}

export async function restoreServerPushIfSubscribed(
  reminders: HabitReminder[] = loadHabitReminders()
): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
  if (!isWebPushSupported()) return false;
  if (getNotificationPermission() !== 'granted') return false;
  if (!getPushOptInPreference()) return false;

  const reg = await getReadyServiceWorkerRegistration();
  if (!reg?.pushManager) return false;

  try {
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return false;

    if (memorySession && memorySession.endpoint === sub.endpoint) {
      return await syncRemindersToServer(reminders);
    }

    const publicKey = await fetchServerVapidPublicKey();
    if (!publicKey) return false;

    if (sub.options?.applicationServerKey) {
      const expected = urlBase64ToUint8Array(publicKey);
      const current = new Uint8Array(sub.options.applicationServerKey);
      if (!uint8ArrayEqual(expected, current)) {
        await sub.unsubscribe().catch(() => false);
        const renewed = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: expected,
        });
        return await registerSubscriptionWithServer(renewed, reminders, publicKey);
      }
    }

    return await registerSubscriptionWithServer(sub, reminders, publicKey);
  } catch {
    return false;
  }
}

export async function syncRemindersToServer(reminders: HabitReminder[]): Promise<boolean> {
  const payloadHash = JSON.stringify({ tz: getLocalTimezone(), reminders });
  if (memorySession && payloadHash === lastSyncHash) return true;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return false;

  if (!memorySession) {
    const restored = await restoreServerPushIfSubscribed(reminders);
    return restored;
  }

  try {
    const firebaseHeaders = await getFirebaseIdTokenHeader();
    const res = await fetch('/api/push/reminders', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${memorySession.token}`,
        ...firebaseHeaders,
      },
      body: JSON.stringify({
        subscriptionId: memorySession.subscriptionId,
        timezone: getLocalTimezone(),
        reminders,
      }),
    });

    if (res.status === 401 || res.status === 404) {
      memorySession = null;
      return await restoreServerPushIfSubscribed(reminders);
    }

    if (res.ok) {
      lastSyncHash = payloadHash;
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function scheduleServerRestTimer(
  delaySeconds: number,
  title: string,
  body: string
): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
  if (!memorySession) {
    const restored = await restoreServerPushIfSubscribed(loadHabitReminders());
    if (!restored || !memorySession) return false;
  }

  try {
    const firebaseHeaders = await getFirebaseIdTokenHeader();
    const res = await fetch('/api/push/rest-timer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${memorySession.token}`,
        ...firebaseHeaders,
      },
      body: JSON.stringify({
        subscriptionId: memorySession.subscriptionId,
        action: 'schedule',
        delaySeconds,
        title,
        body,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function cancelServerRestTimer(): Promise<void> {
  if (!memorySession || (typeof navigator !== 'undefined' && !navigator.onLine)) return;
  try {
    const firebaseHeaders = await getFirebaseIdTokenHeader();
    await fetch('/api/push/rest-timer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${memorySession.token}`,
        ...firebaseHeaders,
      },
      body: JSON.stringify({
        subscriptionId: memorySession.subscriptionId,
        action: 'cancel',
      }),
    });
  } catch {
    // Ignore network errors when cancelling timer
  }
}

export async function sendServerTestPush(): Promise<{ ok: boolean; error?: string }> {
  if (!memorySession) {
    const restored = await restoreServerPushIfSubscribed(loadHabitReminders());
    if (!restored || !memorySession) {
      return { ok: false, error: 'Background push subscription is not active.' };
    }
  }

  try {
    const firebaseHeaders = await getFirebaseIdTokenHeader();
    const res = await fetch('/api/push/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${memorySession.token}`,
        ...firebaseHeaders,
      },
      body: JSON.stringify({
        subscriptionId: memorySession.subscriptionId,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; gone?: boolean };
    if (res.status === 410 || data.gone) {
      memorySession = null;
      notifyStatusChanged();
    }
    if (!res.ok) {
      return { ok: false, error: data.error || 'Push server rejected test notification.' };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to reach push server.',
    };
  }
}

export async function disableServerPush(): Promise<void> {
  setPushOptInPreference(false);
  const current = memorySession;
  memorySession = null;
  lastSyncHash = '';

  if (current) {
    try {
      const firebaseHeaders = await getFirebaseIdTokenHeader();
      await fetch('/api/push/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${current.token}`,
          ...firebaseHeaders,
        },
        body: JSON.stringify({ subscriptionId: current.subscriptionId }),
      });
    } catch {
      // Ignore network errors
    }
  }

  if (isWebPushSupported()) {
    const reg = await getReadyServiceWorkerRegistration();
    const sub = await reg?.pushManager?.getSubscription().catch(() => null);
    if (sub) {
      await sub.unsubscribe().catch(() => false);
    }
  }

  notifyStatusChanged();
}

export function hasActiveMemoryPushSession(): boolean {
  return memorySession !== null;
}
