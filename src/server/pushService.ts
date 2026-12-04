import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import * as webpush from 'web-push';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

export interface StoredReminder {
  id: string;
  title: string;
  message: string;
  time: string; // HH:MM
  days: number[];
  enabled: boolean;
  lastFiredDate?: string;
}

export interface StoredRestTimer {
  fireAt: number;
  title: string;
  body: string;
}

export interface PushSubscriptionKeys {
  p256dh: string;
  auth: string;
}

export interface PushSubscriptionPayload {
  endpoint: string;
  keys: PushSubscriptionKeys;
}

export interface StoredPushSubscription {
  id: string;
  uid: string | null;
  endpoint: string;
  keys: PushSubscriptionKeys;
  timezone: string;
  reminders: StoredReminder[];
  restTimer: StoredRestTimer | null;
  createdAt: string;
  updatedAt: string;
}

interface PushStoreFile {
  vapidPublicKey?: string;
  vapidPrivateKey?: string;
  signingSecret?: string;
  subscriptions: Record<string, StoredPushSubscription>;
}

const DATA_DIR = path.resolve(process.cwd(), '.maloxie-data');
const STORE_PATH = path.join(DATA_DIR, 'push-store.json');

let adminAuthInstance: ReturnType<typeof getAuth> | null = null;
function getAdminAuth() {
  if (adminAuthInstance) return adminAuthInstance;
  try {
    const projectId = firebaseConfig?.projectId;
    if (!projectId || projectId === 'remixed-project-id') return null;
    const app = getApps().length ? getApp() : initializeApp({ projectId });
    adminAuthInstance = getAuth(app);
    return adminAuthInstance;
  } catch {
    return null;
  }
}

export async function verifyOptionalFirebaseUid(token: string | undefined): Promise<string | null> {
  if (!token || typeof token !== 'string') return null;
  const trimmed = token.trim();
  if (!trimmed) return null;
  const adminAuth = getAdminAuth();
  if (!adminAuth) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(trimmed);
    return decoded?.uid ?? null;
  } catch {
    return null;
  }
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host === '::' ||
    host === '::1' ||
    host === '0:0:0:0:0:0:0:1'
  ) {
    return true;
  }

  if (
    host.includes(':') &&
    (host.startsWith('::ffff:') ||
      host.startsWith('fe80:') ||
      host.startsWith('fc') ||
      host.startsWith('fd'))
  ) {
    return true;
  }

  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }

  return false;
}

export function validatePushSubscriptionInput(
  raw: unknown
): PushSubscriptionPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as {
    endpoint?: unknown;
    keys?: { p256dh?: unknown; auth?: unknown };
  };

  if (typeof candidate.endpoint !== 'string') return null;
  const endpoint = candidate.endpoint.trim();
  if (endpoint.length < 16 || endpoint.length > 2048) return null;

  let parsed: URL;
  try {
    parsed = new URL(endpoint);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') return null;
  if (!parsed.hostname || parsed.hostname.length > 255) return null;
  if (isPrivateOrLoopbackHost(parsed.hostname)) return null;

  const keys = candidate.keys;
  if (!keys || typeof keys !== 'object') return null;
  if (typeof keys.p256dh !== 'string' || typeof keys.auth !== 'string') return null;

  const p256dh = keys.p256dh.trim();
  const auth = keys.auth.trim();
  const b64UrlRegex = /^[A-Za-z0-9\-_]+=*$/;
  if (p256dh.length < 32 || p256dh.length > 256 || !b64UrlRegex.test(p256dh)) return null;
  if (auth.length < 16 || auth.length > 128 || !b64UrlRegex.test(auth)) return null;

  return {
    endpoint,
    keys: { p256dh, auth },
  };
}

export function normalizeTimezone(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim() || raw.length > 100) return 'UTC';
  const tz = raw.trim();
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
    return tz;
  } catch {
    return 'UTC';
  }
}

export function sanitizeReminders(raw: unknown): StoredReminder[] {
  if (!Array.isArray(raw)) return [];
  const results: StoredReminder[] = [];
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

  for (const item of raw.slice(0, 50)) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    if (typeof r.id !== 'string' || !r.id.trim() || r.id.length > 100) continue;
    if (typeof r.title !== 'string' || !r.title.trim()) continue;
    if (typeof r.time !== 'string' || !timeRegex.test(r.time)) continue;
    if (!Array.isArray(r.days)) continue;

    const days = Array.from(
      new Set(
        r.days
          .map((d) => Number(d))
          .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
      )
    ).sort((a, b) => a - b);

    if (days.length === 0) continue;

    const lastFiredDate =
      typeof r.lastFiredDate === 'string' && dateRegex.test(r.lastFiredDate)
        ? r.lastFiredDate
        : undefined;

    results.push({
      id: r.id.trim(),
      title: r.title.trim().slice(0, 80),
      message:
        typeof r.message === 'string' && r.message.trim()
          ? r.message.trim().slice(0, 180)
          : 'Open Maloxie Studio to log your session and keep momentum.',
      time: r.time,
      days,
      enabled: Boolean(r.enabled),
      lastFiredDate,
    });
  }

  return results;
}

function endpointId(endpoint: string): string {
  return `sub_${crypto.createHash('sha256').update(endpoint).digest('hex').slice(0, 32)}`;
}

function getLocalClockInTimezone(date: Date, timeZone: string): {
  dateKey: string;
  timeKey: string;
  weekday: number;
  minutesOfDay: number;
} {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  let hour = Number(map.hour ?? '0');
  if (hour === 24) hour = 0;
  const minute = Number(map.minute ?? '0');
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');

  return {
    dateKey: `${map.year}-${map.month}-${map.day}`,
    timeKey: `${hh}:${mm}`,
    weekday: weekdayMap[map.weekday ?? ''] ?? date.getUTCDay(),
    minutesOfDay: hour * 60 + minute,
  };
}

class PushNotificationService {
  private store: PushStoreFile;
  private vapidPublicKey = '';
  private vapidPrivateKey = '';
  private signingSecret = '';
  private schedulerInterval: ReturnType<typeof setInterval> | null = null;
  private ticking = false;

  constructor() {
    this.store = this.loadStore();
    this.initializeKeys();
  }

  private loadStore(): PushStoreFile {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf8');
        const parsed = JSON.parse(raw) as Partial<PushStoreFile>;
        return {
          vapidPublicKey: parsed.vapidPublicKey,
          vapidPrivateKey: parsed.vapidPrivateKey,
          signingSecret: parsed.signingSecret,
          subscriptions:
            parsed.subscriptions && typeof parsed.subscriptions === 'object'
              ? parsed.subscriptions
              : {},
        };
      }
    } catch {
      // Recover cleanly with empty store
    }
    return { subscriptions: {} };
  }

  private saveStore(): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
      }
      const tmpPath = `${STORE_PATH}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(this.store, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
      });
      fs.renameSync(tmpPath, STORE_PATH);
    } catch (err) {
      console.error('Unable to persist push store:', err instanceof Error ? err.message : err);
    }
  }

  private initializeKeys(): void {
    const envPublic = process.env.VAPID_PUBLIC_KEY?.trim();
    const envPrivate = process.env.VAPID_PRIVATE_KEY?.trim();
    const rawSubject = process.env.VAPID_SUBJECT?.trim() || 'mailto:support@maloxie.app';
    const envSubject =
      rawSubject.startsWith('mailto:') || rawSubject.startsWith('https://')
        ? rawSubject
        : 'mailto:support@maloxie.app';
    const envSigningSecret = process.env.PUSH_SIGNING_SECRET?.trim();

    let dirty = false;

    if (envPublic && envPrivate) {
      this.vapidPublicKey = envPublic;
      this.vapidPrivateKey = envPrivate;
    } else if (this.store.vapidPublicKey && this.store.vapidPrivateKey) {
      this.vapidPublicKey = this.store.vapidPublicKey;
      this.vapidPrivateKey = this.store.vapidPrivateKey;
    } else {
      const generated = webpush.generateVAPIDKeys();
      this.vapidPublicKey = generated.publicKey;
      this.vapidPrivateKey = generated.privateKey;
      this.store.vapidPublicKey = generated.publicKey;
      this.store.vapidPrivateKey = generated.privateKey;
      dirty = true;
    }

    if (envSigningSecret) {
      this.signingSecret = envSigningSecret;
    } else if (this.store.signingSecret) {
      this.signingSecret = this.store.signingSecret;
    } else {
      this.signingSecret = crypto.randomBytes(32).toString('hex');
      this.store.signingSecret = this.signingSecret;
      dirty = true;
    }

    if (dirty) {
      this.saveStore();
    }

    webpush.setVapidDetails(envSubject, this.vapidPublicKey, this.vapidPrivateKey);
  }

  public getPublicKey(): string {
    return this.vapidPublicKey;
  }

  public createSubscriptionToken(subscriptionId: string): string {
    return crypto
      .createHmac('sha256', this.signingSecret)
      .update(subscriptionId)
      .digest('base64url');
  }

  public verifySubscriptionToken(subscriptionId: string, token: string | undefined): boolean {
    if (!token) return false;
    const expected = this.createSubscriptionToken(subscriptionId);
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(token.trim(), 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  public authorize(
    subscriptionId: string,
    pushToken: string | undefined,
    firebaseUid: string | null
  ): StoredPushSubscription | null {
    const record = this.store.subscriptions[subscriptionId];
    if (!record) return null;
    if (this.verifySubscriptionToken(subscriptionId, pushToken)) return record;
    if (record.uid && firebaseUid && record.uid === firebaseUid) return record;
    return null;
  }

  public upsertSubscription(params: {
    subscription: PushSubscriptionPayload;
    timezone: string;
    reminders?: StoredReminder[];
    uid: string | null;
  }): { record: StoredPushSubscription; token: string } {
    const id = endpointId(params.subscription.endpoint);
    const nowIso = new Date().toISOString();
    const existing = this.store.subscriptions[id];

    const record: StoredPushSubscription = {
      id,
      uid: params.uid ?? existing?.uid ?? null,
      endpoint: params.subscription.endpoint,
      keys: params.subscription.keys,
      timezone: params.timezone,
      reminders:
        params.reminders !== undefined
          ? this.mergeLastFiredDates(params.reminders, existing?.reminders)
          : existing?.reminders ?? [],
      restTimer: existing?.restTimer ?? null,
      createdAt: existing?.createdAt ?? nowIso,
      updatedAt: nowIso,
    };

    this.store.subscriptions[id] = record;
    this.saveStore();

    return {
      record,
      token: this.createSubscriptionToken(id),
    };
  }

  private mergeLastFiredDates(
    incoming: StoredReminder[],
    previous: StoredReminder[] | undefined
  ): StoredReminder[] {
    if (!previous || previous.length === 0) return incoming;
    const prevMap = new Map(previous.map((r) => [r.id, r]));
    return incoming.map((rem) => {
      const prev = prevMap.get(rem.id);
      if (!prev) return rem;
      if (!rem.lastFiredDate && prev.lastFiredDate) {
        return { ...rem, lastFiredDate: prev.lastFiredDate };
      }
      return rem;
    });
  }

  public updateReminders(
    subscriptionId: string,
    reminders: StoredReminder[],
    timezone?: string
  ): StoredPushSubscription | null {
    const record = this.store.subscriptions[subscriptionId];
    if (!record) return null;
    record.reminders = this.mergeLastFiredDates(reminders, record.reminders);
    if (timezone) {
      record.timezone = timezone;
    }
    record.updatedAt = new Date().toISOString();
    this.saveStore();
    return record;
  }

  public setRestTimer(
    subscriptionId: string,
    timer: StoredRestTimer | null
  ): StoredPushSubscription | null {
    const record = this.store.subscriptions[subscriptionId];
    if (!record) return null;
    record.restTimer = timer;
    record.updatedAt = new Date().toISOString();
    this.saveStore();
    return record;
  }

  public removeSubscription(subscriptionId: string): boolean {
    if (!this.store.subscriptions[subscriptionId]) return false;
    delete this.store.subscriptions[subscriptionId];
    this.saveStore();
    return true;
  }

  public async sendPushNotification(
    record: StoredPushSubscription,
    payload: {
      title: string;
      body: string;
      tag: string;
      url?: string;
      kind?: 'habit' | 'rest-timer' | 'test';
    }
  ): Promise<{ ok: boolean; gone?: boolean; statusCode?: number; error?: string }> {
    try {
      await webpush.sendNotification(
        {
          endpoint: record.endpoint,
          keys: record.keys,
        },
        JSON.stringify({
          title: payload.title,
          body: payload.body,
          tag: payload.tag,
          url: payload.url || '/',
          kind: payload.kind || 'habit',
        }),
        { TTL: 1800, urgency: payload.kind === 'rest-timer' ? 'high' : 'normal' }
      );
      return { ok: true };
    } catch (err: unknown) {
      const statusCode =
        typeof err === 'object' && err !== null && 'statusCode' in err
          ? Number((err as { statusCode?: unknown }).statusCode)
          : undefined;
      const gone = statusCode === 404 || statusCode === 410;
      if (gone) {
        this.removeSubscription(record.id);
      }
      return {
        ok: false,
        gone,
        statusCode,
        error: err instanceof Error ? err.message : 'Push delivery failed',
      };
    }
  }

  public async processDueNotifications(): Promise<void> {
    if (this.ticking) return;
    this.ticking = true;

    try {
      const now = new Date();
      const nowMs = now.getTime();
      const entries = Object.values(this.store.subscriptions);
      let storeDirty = false;

      for (const record of entries) {
        if (!this.store.subscriptions[record.id]) continue;

        // 1. Due rest timers
        if (record.restTimer && nowMs >= record.restTimer.fireAt) {
          const timerPayload = record.restTimer;
          record.restTimer = null;
          storeDirty = true;
          await this.sendPushNotification(record, {
            title: timerPayload.title,
            body: timerPayload.body,
            tag: 'maloxie-rest-timer',
            url: '/#logger',
            kind: 'rest-timer',
          });
        }

        // 2. Due scheduled habit reminders in subscriber's local timezone
        if (!this.store.subscriptions[record.id] || record.reminders.length === 0) {
          continue;
        }

        const local = getLocalClockInTimezone(now, record.timezone || 'UTC');
        for (const rem of record.reminders) {
          if (!rem.enabled) continue;
          if (!rem.days.includes(local.weekday)) continue;
          if (rem.lastFiredDate === local.dateKey) continue;

          const [hStr, mStr] = rem.time.split(':');
          const targetMinutes = Number(hStr) * 60 + Number(mStr);
          const diff = local.minutesOfDay - targetMinutes;
          // Fire cleanly within the scheduled minute or up to 1 minute catch-up window
          if (diff >= 0 && diff <= 1) {
            rem.lastFiredDate = local.dateKey;
            storeDirty = true;
            await this.sendPushNotification(record, {
              title: rem.title,
              body: rem.message,
              tag: `maloxie-habit-${rem.id}`,
              url: '/',
              kind: 'habit',
            });
          }
        }
      }

      if (storeDirty) {
        this.saveStore();
      }
    } finally {
      this.ticking = false;
    }
  }

  public startScheduler(): void {
    if (this.schedulerInterval) return;
    void this.processDueNotifications();
    this.schedulerInterval = setInterval(() => {
      void this.processDueNotifications();
    }, 15_000);
  }
}

export const pushService = new PushNotificationService();
