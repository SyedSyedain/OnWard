/** The monitoring: real requests are counted and timed, nothing secret reaches it, and it never gets in the way. */

import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'onward-observe-test-'));
Object.assign(process.env, { NODE_ENV: 'test', DATA_DIRECTORY: dataDirectory, MONGODB_URI: '', OPENAI_API_KEY: '', GEMINI_API_KEY: '' });
const { createApp } = await import('../src/app.js');
const { createMetrics, percentile } = await import('../src/services/observability/metrics.js');
const { actionOf } = await import('../src/services/observability/actions.js');
const { deviceOf } = await import('../src/services/observability/device.js');

let server;
let baseUrl;
before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => {
  server.close();
  fs.rmSync(dataDirectory, { recursive: true, force: true });
});

const DEVICE = 'a1b2c3d4e5f60718293a4b5c';
const browser = { 'User-Agent': 'Mozilla/5.0 (Macintosh)', Cookie: `onward_device=${DEVICE}` };
const metrics = async (minutes = 15) => (await fetch(`${baseUrl}/observability/metrics?minutes=${minutes}`)).json();

test('requests are counted, failures and times included, and nothing secret is kept', async () => {
  const before = await metrics();
  const started = await fetch(`${baseUrl}/sessions`, { method: 'POST', headers: { ...browser, 'Content-Type': 'application/json' }, body: JSON.stringify({ studentName: 'Test Student', difficulty: 'easy' }) });
  assert.equal(started.status, 201);
  const { session } = await started.json();
  assert.equal((await fetch(`${baseUrl}/sessions/${session.id}?secret=1`, { headers: browser })).status, 200);
  assert.equal((await fetch(`${baseUrl}/no-such-thing`, { headers: browser })).status, 404);
  assert.equal((await fetch(`${baseUrl}/sessions`, { method: 'POST', headers: { ...browser, 'Content-Type': 'application/json' }, body: '{' })).status, 400);

  const now = await metrics();
  assert.equal(now.total.requests - before.total.requests, 4);
  assert.equal(now.total.failed - before.total.failed, 2);
  assert.equal(now.lastMinute.requests, now.total.requests);
  assert.equal(now.range.clientErrors, now.range.failed);
  assert.ok(now.range.averageMs > 0 && now.range.p95Ms >= now.range.averageMs / 2);
  assert.deepEqual(now.log.slice(0, 4).map((entry) => [entry.action, entry.status]), [
    ['Started a ticket', 400],
    ['Asked for an unknown address', 404],
    ['Opened a ticket', 200],
    ['Started a ticket', 201],
  ]);
  assert.equal(now.routes.find((route) => route.route === '/api/sessions/:ticket').requests, 1);
  assert.equal(now.perMinute.at(-1).requests, now.lastMinute.requests);
  // The ticket's id opens it, so it must never be shown; neither may the query or the student's name.
  const shown = JSON.stringify(now);
  for (const secret of [session.id, 'secret=1', 'Test Student', DEVICE]) assert.ok(!shown.includes(secret), secret);
});

test("the dashboard's own requests and health checks are not counted", async () => {
  const before = await metrics();
  await fetch(`${baseUrl}/health`);
  await metrics();
  const now = await metrics();
  assert.equal(now.total.requests, before.total.requests);
});

test('a browser that reports itself is one active device, across pages and requests', async () => {
  const visit = (body, headers = browser) => fetch(`${baseUrl}/observability/visits`, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const answer = await visit({ device: DEVICE, page: 'profile' }, { 'User-Agent': 'Mozilla/5.0 (Macintosh)' });
  assert.equal(answer.status, 204);
  assert.match(answer.headers.get('set-cookie'), /onward_device=a1b2.*HttpOnly/);
  await visit({ device: DEVICE });
  await fetch(`${baseUrl}/simulations`, { headers: browser });
  await visit({ device: 'ffffffffffffffffffffffff', page: 'home' }, { 'User-Agent': 'Mozilla/5.0 (iPhone; Mobile)' });

  const now = await metrics();
  assert.equal(now.active.devices, 2);
  assert.deepEqual(now.active.kinds, { desktop: 1, phone: 1 });
  assert.equal(now.total.pages, 2);
  assert.equal(now.log[0].action, 'Opened the home page');
  assert.equal(now.log[1].device, now.log[2].device);
  // A browser that cannot keep its name sends a new one, but its cookie says who it is.
  await visit({ device: 'eeeeeeeeeeeeeeeeeeeeeeee', page: 'tasks' });
  assert.equal((await metrics()).active.devices, 2);
  assert.equal((await visit({ device: 'short' })).status, 400);
  assert.equal((await visit({ device: DEVICE, page: '../admin' })).status, 400);
});

test('per minute, P95 and devices follow the clock', () => {
  let clock = Date.UTC(2026, 11, 2, 10, 0, 30);
  const metrics = createMetrics(() => clock);
  const device = { key: 'k', kind: 'desktop' };
  for (const ms of [10, 20, 30, 40, 1000]) metrics.recordRequest({ method: 'GET', address: '/api/tasks', status: ms === 1000 ? 500 : 200, ms, device });
  clock += 60_000;
  metrics.recordRequest({ method: 'GET', address: '/api/tasks', status: 401, ms: 5, device });
  metrics.recordRequest({ method: 'GET', address: '/api/tasks', status: 200, ms: 5, cancelled: true });

  const snap = metrics.snapshot(5);
  assert.deepEqual(snap.perMinute.slice(-2).map((minute) => [minute.requests, minute.failed, minute.p95Ms]), [[5, 1, 1000], [1, 1, 5]]);
  assert.deepEqual([snap.lastMinute.requests, snap.range.requests, snap.range.serverErrors, snap.range.clientErrors, snap.total.cancelled], [1, 6, 1, 1, 1]);
  assert.equal(snap.range.errorRate, 33.3);
  assert.equal(snap.active.devices, 1);
  clock += 3 * 60_000;
  assert.equal(metrics.snapshot(5).active.devices, 0);
  clock += 60 * 60_000;
  assert.equal(metrics.snapshot(60).range.requests, 0);
  assert.equal(percentile([5, 1, 3, 2, 4], 0.95), 5);
  assert.equal(percentile([], 0.95), null);
});

test('every address of the API has a name, and tokens in links are not kept', () => {
  assert.equal(actionOf('POST', '/api/sessions/abc/test-runs').action, 'Ran the tests');
  assert.equal(actionOf('GET', '/api/git/SECRETTOKEN/onward-x/info/refs').route, '/api/git/:token/:name/info/refs');
  assert.equal(actionOf('GET', '/api/sessions/a/b/c/d').route, '(unknown address)');
  const routes = fs.readFileSync(new URL('../src/routes/index.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../src/routes/sessions.routes.js', import.meta.url), 'utf8');
  const named = [...routes.matchAll(/Router\.(get|post|put|delete)\('([^']+)'/g)].length;
  assert.ok(named >= 30);
});

test('a tool without a browser is one device, whichever proxy address it comes through', () => {
  const tool = (ip, key = 'abc') => ({ ip, headers: {}, get: (name) => ({ 'User-Agent': 'curl/8', Authorization: `Bearer ${key}` })[name] });
  assert.equal(deviceOf(tool('10.0.0.1')).key, deviceOf(tool('10.0.0.2')).key);
  assert.notEqual(deviceOf(tool('10.0.0.1')).key, deviceOf(tool('10.0.0.1', 'other')).key);
  assert.equal(deviceOf(tool('10.0.0.1')).kind, 'vscode');
});
