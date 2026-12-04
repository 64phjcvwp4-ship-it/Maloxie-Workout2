import { clientsClaim } from 'workbox-core';
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

interface PrecacheEntry {
  url: string;
  revision: string | null;
}

interface SWPushEvent extends Event {
  data?: {
    json: () => unknown;
    text: () => string;
  } | null;
  waitUntil: (promise: Promise<unknown>) => void;
}

interface SWNotificationClickEvent extends Event {
  notification: Notification & { data?: { url?: string } };
  waitUntil: (promise: Promise<unknown>) => void;
}

interface SWPushSubscriptionChangeEvent extends Event {
  oldSubscription?: { options?: PushSubscriptionOptionsInit } | null;
  waitUntil: (promise: Promise<unknown>) => void;
}

interface SWWindowClient {
  url: string;
  focused?: boolean;
  focus: () => Promise<SWWindowClient>;
  navigate?: (url: string) => Promise<SWWindowClient | null>;
}

interface SWGlobal {
  __WB_MANIFEST?: Array<PrecacheEntry | string>;
  location: Location;
  skipWaiting: () => Promise<void>;
  registration: ServiceWorkerRegistration & {
    pushManager: PushManager;
  };
  clients: {
    matchAll: (options?: { type?: string; includeUncontrolled?: boolean }) => Promise<SWWindowClient[]>;
    openWindow: (url: string) => Promise<SWWindowClient | null>;
  };
  addEventListener: (
    type: string,
    listener: (event: Event) => void
  ) => void;
}

declare global {
  interface Window {
    __WB_MANIFEST?: Array<PrecacheEntry | string>;
  }
}

const sw = self as unknown as SWGlobal;

void sw.skipWaiting();
clientsClaim();

const manifestEntries = self.__WB_MANIFEST;
const precacheList = Array.isArray(manifestEntries) ? manifestEntries : [];
precacheAndRoute(precacheList);
cleanupOutdatedCaches();

const hasIndexPrecached = precacheList.some((entry) =>
  typeof entry === 'string'
    ? entry === '/index.html' || entry === 'index.html'
    : entry.url === '/index.html' || entry.url === 'index.html'
);

if (hasIndexPrecached) {
  registerRoute(
    new NavigationRoute(createHandlerBoundToURL('/index.html'), {
      denylist: [/^\/api\//, /^\/__\//],
    })
  );
} else {
  registerRoute(
    new NavigationRoute(
      new NetworkFirst({
        cacheName: 'maloxie-dev-shell',
        networkTimeoutSeconds: 4,
      }),
      {
        denylist: [/^\/api\//, /^\/__\//],
      }
    )
  );
}

registerRoute(
  /^https:\/\/fonts\.googleapis\.com\/.*/i,
  new CacheFirst({
    cacheName: 'google-fonts-stylesheets',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  }),
  'GET'
);

registerRoute(
  /^https:\/\/fonts\.gstatic\.com\/.*/i,
  new CacheFirst({
    cacheName: 'google-fonts-webfonts',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 16,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  }),
  'GET'
);

registerRoute(
  /\/assets\/.*\.(?:png|jpg|jpeg|svg|webp)$/i,
  new CacheFirst({
    cacheName: 'maloxie-static-assets',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 40,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  }),
  'GET'
);

registerRoute(
  /\/api\/health$/i,
  new NetworkFirst({
    cacheName: 'maloxie-api-health',
    networkTimeoutSeconds: 3,
    plugins: [
      new ExpirationPlugin({
        maxEntries: 4,
        maxAgeSeconds: 60 * 60 * 24,
      }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  }),
  'GET'
);

sw.addEventListener('push', (rawEvent: Event) => {
  const event = rawEvent as SWPushEvent;
  let title = 'Maloxie Reminder';
  let body = 'Open Maloxie Studio to continue your training session.';
  let tag = 'maloxie-push';
  let url = '/';

  if (event.data) {
    try {
      const parsed = event.data.json() as {
        title?: unknown;
        body?: unknown;
        tag?: unknown;
        url?: unknown;
      };
      if (typeof parsed.title === 'string' && parsed.title.trim()) {
        title = parsed.title.trim();
      }
      if (typeof parsed.body === 'string' && parsed.body.trim()) {
        body = parsed.body.trim();
      }
      if (typeof parsed.tag === 'string' && parsed.tag.trim()) {
        tag = parsed.tag.trim();
      }
      if (typeof parsed.url === 'string' && parsed.url.startsWith('/')) {
        url = parsed.url;
      }
    } catch {
      const text = event.data.text?.();
      if (text && text.trim()) {
        body = text.trim();
      }
    }
  }

  const options: NotificationOptions & { renotify?: boolean; vibrate?: number[] } = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag,
    renotify: true,
    vibrate: [140, 60, 140],
    data: { url },
  };

  event.waitUntil(sw.registration.showNotification(title, options));
});

sw.addEventListener('notificationclick', (rawEvent: Event) => {
  const event = rawEvent as SWNotificationClickEvent;
  event.notification.close();

  const rawUrl = event.notification.data?.url;
  const targetPath = typeof rawUrl === 'string' && rawUrl.startsWith('/') ? rawUrl : '/';
  const targetUrl = new URL(targetPath, sw.location.origin).href;

  event.waitUntil(
    sw.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if (client.url.startsWith(sw.location.origin)) {
            return client.focus();
          }
        }
        return sw.clients.openWindow(targetUrl);
      })
  );
});

sw.addEventListener('pushsubscriptionchange', (rawEvent: Event) => {
  const event = rawEvent as SWPushSubscriptionChangeEvent;
  const appServerKey = event.oldSubscription?.options?.applicationServerKey;
  if (!appServerKey) return;

  event.waitUntil(
    sw.registration.pushManager
      .subscribe({
        userVisibleOnly: true,
        applicationServerKey: appServerKey,
      })
      .then((newSub) =>
        fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subscription: newSub.toJSON(),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          }),
        })
      )
      .catch(() => undefined)
  );
});
