/**
 * Measures every request to the API, from arriving to the last byte of its answer. It only listens: it never
 * changes a request or an answer, and a problem in here never becomes a problem for the student.
 */

import { logger } from '../lib/logger.js';
import { deviceOf } from '../services/observability/device.js';
import { metrics } from '../services/observability/metrics.js';

// The dashboard's own requests and the host's health checks are not activity of the app.
const NOT_MEASURED = /^\/api\/(observability|health)(\/|$)/;

let warned = false;
function quietly(work) {
  try {
    work();
  } catch (error) {
    if (!warned) logger.warn('A request could not be measured', { reason: error.message });
    warned = true;
  }
}

export function observe(req, res, next) {
  quietly(() => {
    const [address] = req.originalUrl.split('?');
    if (req.method === 'OPTIONS' || !address.startsWith('/api/') || NOT_MEASURED.test(address)) return;
    const started = performance.now();
    let done = false;
    const record = (cancelled) =>
      quietly(() => {
        if (done) return;
        done = true;
        metrics.recordRequest({
          method: req.method,
          address,
          status: res.statusCode,
          ms: performance.now() - started,
          device: deviceOf(req),
          userId: req.user === undefined ? undefined : (req.user?.id ?? null),
          cancelled,
        });
      });
    res.once('finish', () => record(false));
    res.once('close', () => record(true));
  });
  next();
}
