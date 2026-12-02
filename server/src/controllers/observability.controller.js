import { primaryProvider } from '../services/ai/llm.js';
import { setCookie } from '../lib/cookies.js';
import { readCookie } from '../lib/cookies.js';
import { DEVICE_ID, deviceCookieName, deviceOf } from '../services/observability/device.js';
import { metrics, serverHealth } from '../services/observability/metrics.js';
import { storageStatus } from '../store/index.js';

const DAY = 86_400_000;

/** For the dashboard. Counts and times only, so it needs no account. */
export function getMetrics(req, res) {
  const { minutes } = req.valid.query;
  res.set('Cache-Control', 'no-store').json({
    ...metrics.snapshot(minutes),
    server: { ...serverHealth(), storage: storageStatus(), ai: primaryProvider() },
  });
}

/** The web app opened a page, or is still open. */
export function recordVisit(req, res) {
  const { device, page } = req.valid.body;
  // The cookie comes first: a browser that cannot keep the app's own name for itself makes a new one on every load.
  const known = readCookie(req, deviceCookieName);
  const id = known && DEVICE_ID.test(known) ? known : device;
  metrics.recordVisit({ device: deviceOf(req, id), page });
  // Sent along with the app's other requests, so they can be counted to the same device.
  setCookie(res, deviceCookieName, id, DAY);
  res.status(204).end();
}
