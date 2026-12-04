export type NotificationPermissionState = NotificationPermission | 'unsupported';

export interface HabitReminder {
  id: string;
  title: string;
  message: string;
  time: string; // "HH:MM" 24-hour format
  days: number[]; // 0 = Sun ... 6 = Sat
  enabled: boolean;
  lastFiredDate?: string; // "YYYY-MM-DD"
}

const REMINDERS_STORAGE_KEY = 'maloxie_habit_reminders_v1';
const TIMER_ALERTS_STORAGE_KEY = 'maloxie_rest_timer_alerts_v1';
export const HABIT_REMINDERS_UPDATED_EVENT = 'maloxie:habit-reminders-updated';

export const DEFAULT_HABIT_REMINDERS: HabitReminder[] = [
  {
    id: 'rem_training_session',
    title: 'Training Session Check-In',
    message: 'Warm up, open Maloxie Logger, and push progressive overload.',
    time: '18:00',
    days: [1, 3, 5],
    enabled: false,
  },
  {
    id: 'rem_hydration_creatine',
    title: 'Daily Hydration & Creatine',
    message: 'Log 5g creatine and hit your morning hydration target.',
    time: '09:00',
    days: [0, 1, 2, 3, 4, 5, 6],
    enabled: false,
  },
  {
    id: 'rem_sleep_recovery',
    title: 'Recovery & Sleep Log',
    message: 'Record bodyweight, soreness, and wind down for 8h sleep.',
    time: '21:30',
    days: [0, 1, 2, 3, 4, 5, 6],
    enabled: false,
  },
];

export function isNotificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermissionState {
  if (!isNotificationsSupported()) return 'unsupported';
  return window.Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (!isNotificationsSupported()) return 'unsupported';
  try {
    const result = await window.Notification.requestPermission();
    return result;
  } catch {
    return window.Notification.permission;
  }
}

export async function sendBrowserNotification(options: {
  title: string;
  body: string;
  tag?: string;
  renotify?: boolean;
}): Promise<boolean> {
  if (!isNotificationsSupported() || window.Notification.permission !== 'granted') {
    return false;
  }

  const notifOptions: NotificationOptions & { renotify?: boolean } = {
    body: options.body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: options.tag,
    renotify: options.renotify ?? Boolean(options.tag),
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(options.title, notifOptions);
        return true;
      }
    }
  } catch {
    // Fallback to window Notification API below
  }

  try {
    const n = new window.Notification(options.title, notifOptions);
    n.onclick = () => {
      window.focus();
      n.close();
    };
    return true;
  } catch {
    return false;
  }
}

export function playTimerChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.075, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playTone(880, 0, 0.18);
    playTone(1318.5, 0.16, 0.28);

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 650);
  } catch {
    // Ignore audio context restrictions
  }
}

export function loadHabitReminders(): HabitReminder[] {
  if (typeof window === 'undefined') return DEFAULT_HABIT_REMINDERS;
  try {
    const raw = window.localStorage.getItem(REMINDERS_STORAGE_KEY);
    if (!raw) return DEFAULT_HABIT_REMINDERS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_HABIT_REMINDERS;
    }
    return parsed.filter(
      (item): item is HabitReminder =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as HabitReminder).id === 'string' &&
        typeof (item as HabitReminder).title === 'string' &&
        typeof (item as HabitReminder).time === 'string' &&
        Array.isArray((item as HabitReminder).days)
    );
  } catch {
    return DEFAULT_HABIT_REMINDERS;
  }
}

export function saveHabitReminders(reminders: HabitReminder[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
    window.dispatchEvent(new CustomEvent(HABIT_REMINDERS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadRestTimerAlertsEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(TIMER_ALERTS_STORAGE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function saveRestTimerAlertsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TIMER_ALERTS_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage quota errors
  }
}
