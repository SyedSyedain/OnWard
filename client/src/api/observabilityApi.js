/**
 * Not through httpClient: monitoring must not retry, wait or show the "waking up" note, and must not
 * disturb the app when it fails.
 */

import { BASE_URL } from './httpClient.js';

const TIMEOUT_MS = 10_000;

export const observabilityApi = {
  async metrics(minutes) {
    const response = await fetch(`${BASE_URL}/observability/metrics?minutes=${minutes}`, { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error(`The server answered ${response.status}.`);
    return response.json();
  },
  /** Never fails: a visit that cannot be reported is not reported. */
  visit(device, page) {
    fetch(`${BASE_URL}/observability/visits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device, page }),
      keepalive: true,
    }).catch(() => {});
  },
};
