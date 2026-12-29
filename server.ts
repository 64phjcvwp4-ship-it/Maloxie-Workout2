import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  generateCoachResponse,
  generateTrainingProgram,
} from './src/services/maloxieEngine.ts';
import {
  normalizeTimezone,
  pushService,
  sanitizeReminders,
  validatePushSubscriptionInput,
  verifyOptionalFirebaseUid,
} from './src/server/pushService.ts';
import { verifyGumroadLicense } from './src/server/licenseService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

function extractPushCredentials(req: express.Request): {
  pushToken: string | undefined;
  firebaseHeader: string | undefined;
} {
  const authHeader = req.get('authorization') || '';
  const pushToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : undefined;
  const firebaseHeader = req.get('x-firebase-auth') || undefined;
  return { pushToken, firebaseHeader };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'maloxie-api', webPushReady: true });
});

app.post('/api/verify-license', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = await verifyGumroadLicense(body.licenseKey, body.isActivation);
    res.status(result.status).json(result.body);
  } catch {
    res.status(503).json({
      valid: false,
      reason:
        'Unable to reach Gumroad license verification right now. Please try again in a moment.',
    });
  }
});

app.get('/api/push/vapid-public-key', (_req, res) => {
  res.json({ publicKey: pushService.getPublicKey(), enabled: true });
});

app.post('/api/push/subscribe', async (req, res) => {
  try {
    const { subscription, timezone, reminders } = req.body ?? {};
    const validSub = validatePushSubscriptionInput(subscription);
    if (!validSub) {
      res.status(400).json({ error: 'Invalid Web Push subscription payload.' });
      return;
    }

    const { firebaseHeader } = extractPushCredentials(req);
    const uid = await verifyOptionalFirebaseUid(firebaseHeader);
    const tz = normalizeTimezone(timezone);
    const cleanReminders =
      reminders !== undefined ? sanitizeReminders(reminders) : undefined;

    const { record, token } = pushService.upsertSubscription({
      subscription: validSub,
      timezone: tz,
      reminders: cleanReminders,
      uid,
    });

    res.json({
      subscriptionId: record.id,
      token,
      publicKey: pushService.getPublicKey(),
      timezone: record.timezone,
      reminderCount: record.reminders.length,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Unable to save push subscription: ${msg}` });
  }
});

app.put('/api/push/reminders', async (req, res) => {
  try {
    const { subscriptionId, reminders, timezone } = req.body ?? {};
    if (typeof subscriptionId !== 'string' || !subscriptionId.trim()) {
      res.status(400).json({ error: 'subscriptionId is required.' });
      return;
    }

    const { pushToken, firebaseHeader } = extractPushCredentials(req);
    const uid = await verifyOptionalFirebaseUid(firebaseHeader);
    const authorized = pushService.authorize(subscriptionId.trim(), pushToken, uid);
    if (!authorized) {
      res.status(401).json({ error: 'Unauthorized push subscription update.' });
      return;
    }

    const cleanReminders = sanitizeReminders(reminders);
    const tz = timezone ? normalizeTimezone(timezone) : undefined;
    const updated = pushService.updateReminders(authorized.id, cleanReminders, tz);

    res.json({
      ok: true,
      timezone: updated?.timezone ?? authorized.timezone,
      reminderCount: updated?.reminders.length ?? 0,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Unable to update push reminders: ${msg}` });
  }
});

app.post('/api/push/rest-timer', async (req, res) => {
  try {
    const { subscriptionId, action, delaySeconds, title, body } = req.body ?? {};
    if (typeof subscriptionId !== 'string' || !subscriptionId.trim()) {
      res.status(400).json({ error: 'subscriptionId is required.' });
      return;
    }

    const { pushToken, firebaseHeader } = extractPushCredentials(req);
    const uid = await verifyOptionalFirebaseUid(firebaseHeader);
    const authorized = pushService.authorize(subscriptionId.trim(), pushToken, uid);
    if (!authorized) {
      res.status(401).json({ error: 'Unauthorized push rest timer request.' });
      return;
    }

    if (action === 'cancel') {
      pushService.setRestTimer(authorized.id, null);
      res.json({ ok: true, scheduled: false });
      return;
    }

    const secs = Number(delaySeconds);
    if (!Number.isFinite(secs) || secs < 1 || secs > 7200) {
      res.status(400).json({ error: 'delaySeconds must be between 1 and 7200.' });
      return;
    }

    const safeTitle =
      typeof title === 'string' && title.trim()
        ? title.trim().slice(0, 80)
        : 'Rest Complete — Back Under the Bar';
    const safeBody =
      typeof body === 'string' && body.trim()
        ? body.trim().slice(0, 180)
        : 'Rest interval finished. Time for your next set.';

    pushService.setRestTimer(authorized.id, {
      fireAt: Date.now() + Math.round(secs * 1000),
      title: safeTitle,
      body: safeBody,
    });

    res.json({ ok: true, scheduled: true, delaySeconds: Math.round(secs) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Unable to schedule rest timer push: ${msg}` });
  }
});

app.post('/api/push/test', async (req, res) => {
  try {
    const { subscriptionId } = req.body ?? {};
    if (typeof subscriptionId !== 'string' || !subscriptionId.trim()) {
      res.status(400).json({ error: 'subscriptionId is required.' });
      return;
    }

    const { pushToken, firebaseHeader } = extractPushCredentials(req);
    const uid = await verifyOptionalFirebaseUid(firebaseHeader);
    const authorized = pushService.authorize(subscriptionId.trim(), pushToken, uid);
    if (!authorized) {
      res.status(401).json({ error: 'Unauthorized push test request.' });
      return;
    }

    const result = await pushService.sendPushNotification(authorized, {
      title: 'Maloxie Background Push Ready',
      body: 'Scheduled habit reminders and rest timers will now fire even when the browser is closed.',
      tag: 'maloxie-test-alert',
      url: '/',
      kind: 'test',
    });

    if (!result.ok) {
      res.status(result.gone ? 410 : 502).json({
        ok: false,
        gone: Boolean(result.gone),
        error: result.error || 'Push service rejected notification.',
      });
      return;
    }

    res.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Failed to send test push: ${msg}` });
  }
});

app.post('/api/push/unsubscribe', async (req, res) => {
  try {
    const { subscriptionId } = req.body ?? {};
    if (typeof subscriptionId !== 'string' || !subscriptionId.trim()) {
      res.status(400).json({ error: 'subscriptionId is required.' });
      return;
    }

    const { pushToken, firebaseHeader } = extractPushCredentials(req);
    const uid = await verifyOptionalFirebaseUid(firebaseHeader);
    const authorized = pushService.authorize(subscriptionId.trim(), pushToken, uid);
    if (!authorized) {
      res.status(401).json({ error: 'Unauthorized push unsubscribe request.' });
      return;
    }

    pushService.removeSubscription(authorized.id);
    res.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Failed to unsubscribe push: ${msg}` });
  }
});

app.post('/api/ai/coach', (req, res) => {
  try {
    const { question, history, trainingContext } = req.body ?? {};
    if (!question || typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Please enter a training question for Maloxie AI.' });
      return;
    }

    const answer = generateCoachResponse({
      question,
      history,
      trainingContext,
    });

    res.json({ answer });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Maloxie AI could not complete the request: ${msg}` });
  }
});

app.post('/api/ai/program', (req, res) => {
  try {
    const { goalPrompt, durationWeeks, daysPerWeek, includeDeload, splitPreference, trainingContext } =
      req.body ?? {};

    const program = generateTrainingProgram({
      goalPrompt,
      durationWeeks,
      daysPerWeek,
      includeDeload,
      splitPreference,
      trainingContext,
    });

    res.json({ program });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Maloxie AI could not generate the program: ${msg}` });
  }
});

async function startServer() {
  pushService.startScheduler();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        setHeaders(res, filePath) {
          const base = path.basename(filePath);
          if (base === 'sw.js') {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else if (base === 'index.html' || base === 'manifest.webmanifest') {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Maloxie server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Maloxie server:', err);
  process.exit(1);
});
