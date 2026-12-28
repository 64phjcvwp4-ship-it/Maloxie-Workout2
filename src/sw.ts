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

interface SWExtendableEvent extends Event {
  waitUntil: (promise: Promise<unknown>) => void;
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
  caches: CacheStorage;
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

const STATIC_IMAGE_CACHE = 'maloxie-static-assets';
const MANIFEST_CACHE = 'maloxie-manifest';
const DEV_SHELL_CACHE = 'maloxie-dev-shell';
const DEV_ASSETS_CACHE = 'maloxie-dev-assets';

const WARM_IMAGE_URLS = [
  '/icon.svg',
  '/apple-touch-icon.png',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/assets/maloxie-logo-white.png',
  '/assets/maloxie-logo-mask.png',
  '/src/assets/images/guide_set_volume_e1rm_1796924032800.jpg',
  '/src/assets/images/guide_body_measurements_1796924032087.jpg',
  '/src/assets/images/guide_goals_splits_1796924032842.jpg',
  '/src/assets/images/guide_ai_push_coach_1796924033257.jpg',
];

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

// Warm critical images & manifest into runtime caches so every tab works offline on first visit.
sw.addEventListener('install', (rawEvent: Event) => {
  const event = rawEvent as SWExtendableEvent;
  event.waitUntil(
    (async () => {
      try {
        const imgCache = await sw.caches.open(STATIC_IMAGE_CACHE);
        await Promise.allSettled(
          WARM_IMAGE_URLS.map(async (url) => {
            const existing = await imgCache.match(url);
            if (!existing) {
              const res = await fetch(url);
              if (res.ok) await imgCache.put(url, res);
            }
          })
        );
      } catch {
        // Ignore offline/partial install warm failures
      }
      try {
        const manifestCache = await sw.caches.open(MANIFEST_CACHE);
        const res = await fetch('/manifest.webmanifest');
        if (res.ok) await manifestCache.put('/manifest.webmanifest', res);
      } catch {
        // Ignore offline/partial install warm failures
      }
      if (!hasIndexPrecached) {
        try {
          const shellCache = await sw.caches.open(DEV_SHELL_CACHE);
          const res = await fetch('/');
          if (res.ok) {
            await shellCache.put('/', res.clone());
            await shellCache.put('/index.html', res);
          }
        } catch {
          // Ignore dev shell warm failure
        }
      }
    })()
  );
});

const offlineHtmlFallback = () =>
  new Response(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Maloxie Offline</title></head><body style="font-family:system-ui,sans-serif;padding:2rem;text-align:center;color:#261A66"><h1>You are offline</h1><p>Reconnect briefly to load Maloxie once, then it will be available offline.</p></body></html>',
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );

// SPA Navigation routing (production precached index.html, dev cached root shell)
if (hasIndexPrecached) {
  const indexHandler = createHandlerBoundToURL('/index.html');
  registerRoute(
    new NavigationRoute(
      async (params) => {
        try {
          return await indexHandler(params);
        } catch {
          return (
            (await sw.caches.match('/index.html', { ignoreSearch: true })) ||
            (await sw.caches.match('/', { ignoreSearch: true })) ||
            offlineHtmlFallback()
          );
        }
      },
      {
        denylist: [/^\/api\//, /^\/__\//, /\/[^/?]+\.[^/]+$/],
      }
    )
  );
} else {
  const devNavStrategy = new NetworkFirst({
    cacheName: DEV_SHELL_CACHE,
    networkTimeoutSeconds: 3,
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  });

  registerRoute(
    new NavigationRoute(
      async (params) => {
        try {
          const response = await devNavStrategy.handle(params);
          if (response) return response;
        } catch {
          // Fallback to cached root shell below
        }
        const cache = await sw.caches.open(DEV_SHELL_CACHE);
        return (
          (await cache.match('/', { ignoreSearch: true })) ||
          (await cache.match('/index.html', { ignoreSearch: true })) ||
          offlineHtmlFallback()
        );
      },
      {
        denylist: [/^\/api\//, /^\/__\//, /\/[^/?]+\.[^/]+$/],
      }
    )
  );
}

// Web App Manifest
registerRoute(
  ({ url, sameOrigin }) => sameOrigin && url.pathname === '/manifest.webmanifest',
  new NetworkFirst({
    cacheName: MANIFEST_CACHE,
    networkTimeoutSeconds: 3,
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  }),
  'GET'
);

// Google Fonts stylesheets & webfonts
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

// All same-origin images & icons (including /src/assets/images/*.jpg, /assets/*, /pwa-*.png, /icon.svg)
registerRoute(
  ({ url, request, sameOrigin }) =>
    sameOrigin &&
    (request.destination === 'image' ||
      /\.(?:png|jpg|jpeg|svg|webp|gif|avif|ico)$/i.test(url.pathname)),
  new CacheFirst({
    cacheName: STATIC_IMAGE_CACHE,
    plugins: [
      new ExpirationPlugin({
        maxEntries: 80,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  }),
  'GET'
);

// In dev mode (when Vite doesn't precache hashed bundles), cache same-origin modules, styles, and fonts
// so reloading the preview offline continues to work.
if (!hasIndexPrecached) {
  registerRoute(
    ({ url, request, sameOrigin }) => {
      if (!sameOrigin) return false;
      if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/__/')) return false;
      if (request.headers.get('upgrade') === 'websocket') return false;
      return (
        request.destination === 'script' ||
        request.destination === 'style' ||
        request.destination === 'font' ||
        request.destination === 'worker' ||
        /^\/(?:src|node_modules|@vite|@fs|@react-refresh|@id)\//.test(url.pathname) ||
        /\.(?:js|mjs|jsx|ts|tsx|css|woff|woff2|wasm)$/i.test(url.pathname)
      );
    },
    new NetworkFirst({
      cacheName: DEV_ASSETS_CACHE,
      networkTimeoutSeconds: 3,
      plugins: [
        new ExpirationPlugin({
          maxEntries: 350,
          maxAgeSeconds: 60 * 60 * 24 * 7,
        }),
        new CacheableResponsePlugin({ statuses: [0, 200] }),
      ],
    }),
    'GET'
  );
}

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
  if (!appServerKey || (typeof navigator !== 'undefined' && !navigator.onLine)) return;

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
