/**
 * What the app is doing right now, measured from real requests and kept in memory only.
 *
 *   request finished ─▶ recordRequest ─▶ counted      snapshot() ─▶ what the dashboard shows
 *
 * Nothing here is stored or made up, so the numbers start again when the server does. No ids, addresses,
 * names or content are kept: see actions.js.
 */

import { monitorEventLoopDelay } from 'node:perf_hooks';
import { actionOf, PAGES } from './actions.js';

const MINUTE = 60_000;
const KEPT_MINUTES = 60;
/** A device counts as active for this long after it was last heard from. The web app reports every 20 seconds. */
const ACTIVE_MS = 2 * MINUTE;
const MAX_REQUESTS = 30_000;
const MAX_LOG = 120;
const MAX_DEVICES = 5_000;

export const isFailure = (status) => status >= 400;

const round = (value) => Math.round(value * 10) / 10;
const average = (values) => (values.length ? round(values.reduce((sum, value) => sum + value, 0) / values.length) : null);

/** Nearest rank: the smallest time that at least `part` of the requests were within. */
export function percentile(values, part) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return round(sorted[Math.max(0, Math.ceil(part * sorted.length) - 1)]);
}

function summarise(requests) {
  const times = requests.map((request) => request.ms);
  const failed = requests.filter((request) => isFailure(request.status));
  const serverErrors = failed.filter((request) => request.status >= 500).length;
  return {
    requests: requests.length,
    failed: failed.length,
    clientErrors: failed.length - serverErrors,
    serverErrors,
    errorRate: requests.length ? round((failed.length / requests.length) * 100) : null,
    averageMs: average(times),
    p95Ms: percentile(times, 0.95),
  };
}

/** @param {() => number} now so tests can move the clock */
export function createMetrics(now = Date.now) {
  const startedAt = now();
  /** Finished requests of the last hour, oldest first. */
  let requests = [];
  /** Page views and requests, newest last. */
  let log = [];
  const devices = new Map();
  const total = { requests: 0, failed: 0, cancelled: 0, pages: 0 };
  let nextId = 1;
  let nextDevice = 1;
  /** When requests had to be dropped early, the time up to which they are missing. */
  let droppedUntil = 0;

  function note(entry) {
    log.push({ id: nextId, ...entry });
    nextId += 1;
    if (log.length > MAX_LOG) log = log.slice(-MAX_LOG);
  }

  /** @returns the device's number on the dashboard, or null when it is not known which device it is */
  function seen(key, kind, userId) {
    if (!key) return null;
    const at = now();
    let device = devices.get(key);
    if (!device || at - device.at > KEPT_MINUTES * MINUTE) {
      if (devices.size >= MAX_DEVICES) forgetDevices(at);
      if (devices.size >= MAX_DEVICES) return null;
      device = { number: nextDevice };
      nextDevice += 1;
      devices.set(key, device);
    }
    Object.assign(device, { at, kind, userId: userId === undefined ? device.userId : userId });
    return device.number;
  }

  function forgetDevices(at) {
    for (const [key, device] of devices) if (at - device.at > ACTIVE_MS) devices.delete(key);
  }

  function forgetRequests(at) {
    const oldest = at - KEPT_MINUTES * MINUTE;
    if (requests.length > 0 && requests[0].at < oldest) requests = requests.filter((request) => request.at >= oldest);
  }

  return {
    /** A request that was answered, or given up on by the one who asked (`cancelled`). */
    recordRequest({ method, address, status, ms, device, userId, cancelled = false }) {
      const at = now();
      const { route, action } = actionOf(method, address);
      const number = seen(device?.key, device?.kind, userId);
      note({ at, type: 'request', method, route, action, status: cancelled ? null : status, ms: round(ms), device: number, kind: device?.kind ?? null });
      // Nobody waited for the answer, so it is neither a success nor a failure.
      if (cancelled) {
        total.cancelled += 1;
        return;
      }
      total.requests += 1;
      if (isFailure(status)) total.failed += 1;
      requests.push({ at, method, route, action, status, ms });
      if (requests.length > MAX_REQUESTS) {
        const dropped = requests.splice(0, Math.ceil(MAX_REQUESTS / 10));
        droppedUntil = dropped.at(-1).at;
      }
    },

    /** The web app on a device opened a page (`page`), or says it is still open (no page). */
    recordVisit({ device, page = null }) {
      const number = seen(device.key, device.kind);
      if (!page) return;
      total.pages += 1;
      note({ at: now(), type: 'page', action: PAGES[page], page, device: number, kind: device.kind });
    },

    /** @param {number} minutes how far back the averages and charts go */
    snapshot(minutes) {
      const at = now();
      forgetRequests(at);
      const recent = requests.filter((request) => request.at > at - MINUTE);
      const inRange = requests.filter((request) => request.at > at - minutes * MINUTE);

      // Whole minutes of the clock; the last one is still being counted.
      const last = Math.floor(at / MINUTE) * MINUTE;
      const perMinute = Array.from({ length: minutes }, (_, index) => ({ start: last - (minutes - 1 - index) * MINUTE, items: [] }));
      for (const request of requests) perMinute[Math.floor((request.at - perMinute[0].start) / MINUTE)]?.items.push(request);

      const byRoute = Map.groupBy(inRange, (request) => `${request.method} ${request.route}`);
      const active = [...devices.values()].filter((device) => at - device.at <= ACTIVE_MS);

      return {
        at,
        startedAt,
        minutes,
        incomplete: droppedUntil > at - minutes * MINUTE,
        lastMinute: summarise(recent),
        range: summarise(inRange),
        total: { ...total },
        active: {
          windowSeconds: ACTIVE_MS / 1000,
          devices: active.length,
          users: new Set(active.map((device) => device.userId).filter(Boolean)).size,
          kinds: Object.fromEntries([...Map.groupBy(active, (device) => device.kind)].map(([kind, list]) => [kind, list.length])),
        },
        perMinute: perMinute.map(({ start, items }) => ({ start, ...summarise(items) })),
        routes: [...byRoute.values()]
          .map((items) => ({ method: items[0].method, route: items[0].route, action: items[0].action, ...summarise(items) }))
          .sort((a, b) => b.requests - a.requests || a.route.localeCompare(b.route)),
        log: [...log].reverse(),
      };
    },
  };
}

export const metrics = createMetrics();

// How long the server is kept from answering by its own work. `resolution` is how often it looks.
const loop = monitorEventLoopDelay({ resolution: 20 });
let measuringLoop = false;

/** The server itself. The delay is since the last time it was asked for, a few seconds ago. */
export function serverHealth() {
  if (!measuringLoop) {
    loop.enable();
    measuringLoop = true;
  }
  const delay = loop.count > 0 ? round(Math.max(0, loop.percentile(95) / 1e6 - 20)) : null;
  loop.reset();
  return { uptimeSeconds: Math.round(process.uptime()), memoryMb: Math.round(process.memoryUsage.rss() / 1024 / 1024), loopDelayMs: delay };
}
