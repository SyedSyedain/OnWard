/**
 * Coins: earned only for solved tickets, spent on choosing or skipping a ticket, never on a score.
 * Sign-in uses a stand-in for GitHub; no real account, key or database is used.
 */

import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'onward-coins-test-'));
Object.assign(process.env, {
  NODE_ENV: 'test',
  DATA_DIRECTORY: dataDirectory,
  MONGODB_URI: '',
  CLIENT_ORIGIN: 'http://localhost:5173',
  OPENAI_API_KEY: '',
  GEMINI_API_KEY: '',
  GITHUB_CLIENT_ID: 'github-test-id',
  GITHUB_CLIENT_SECRET: 'github-test-secret',
});

const { createApp } = await import('../src/app.js');
const { coinsCollection } = await import('../src/store/index.js');
const { getWallet } = await import('../src/services/coins.service.js');

const solution = path.resolve(import.meta.dirname, '../private/shopsphere/solutions/SS-101/src/services/productService.js');
const realFetch = globalThis.fetch;
let server;
let baseUrl;
let cookie;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  const replies = {
    'https://github.com/login/oauth/access_token': { access_token: 'github-token' },
    'https://api.github.com/user': { id: 7, login: 'coin-tester', name: 'Coin Tester', avatar_url: 'https://avatars.githubusercontent.com/u/7' },
  };
  globalThis.fetch = async (url, options) => (String(url).startsWith(baseUrl) ? realFetch(url, options) : Response.json(replies[String(url)]));

  const started = await realFetch(`${baseUrl}/auth/github/start?returnTo=%2F`, { redirect: 'manual' });
  const state = new URL(started.headers.get('location')).searchParams.get('state');
  const flow = started.headers.getSetCookie().find((entry) => entry.startsWith('onward_flow=')).split(';')[0];
  const done = await realFetch(`${baseUrl}/auth/github/callback?code=x&state=${state}`, { redirect: 'manual', headers: { cookie: flow } });
  cookie = done.headers.getSetCookie().find((entry) => entry.startsWith('onward_login=')).split(';')[0];
});

after(() => {
  globalThis.fetch = realFetch;
  server.close();
  fs.rmSync(dataDirectory, { recursive: true, force: true });
});

async function call(method, route, body, as = cookie) {
  const response = await realFetch(`${baseUrl}${route}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(as && { cookie: as }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: await response.json() };
}

const balance = async () => (await call('GET', '/coins')).body.balance;
/** Leaves `amount` coins in the test account, to reach the "not enough" case without many purchases. */
async function setBalance(amount) {
  const { user } = (await call('GET', '/auth/me')).body;
  coinsCollection.save({ ...coinsCollection.get(user.id), balance: amount });
}

test('a new account starts with 500 coins; guests have no wallet', async () => {
  assert.equal(await balance(), 500);
  assert.equal((await call('GET', '/coins', null, null)).status, 401);
});

test('the ticket list has titles only, nothing about the fix', async () => {
  const { body } = await call('GET', '/simulations/tickets?roleId=backend-developer');
  assert.equal(body.tickets.length, 20);
  assert.ok(!JSON.stringify(body).match(/hint|hiddenTest|context|guide/i));
});

test('choosing, skipping, and earning by solving', async () => {
  const chosen = { simulationId: 'shopsphere', issueId: 'SS-101' };
  assert.equal((await call('POST', '/sessions', { studentName: 'Coin Tester', difficulty: 'easy', roleId: 'backend-developer', chosen }, null)).status, 401, 'guests cannot choose');

  const picked = await call('POST', '/sessions', { studentName: 'Coin Tester', difficulty: 'easy', roleId: 'backend-developer', chosen });
  assert.equal(picked.status, 201);
  assert.equal(picked.body.session.ticket.issueId, 'SS-101');
  assert.equal(await balance(), 475);

  const wrongRole = await call('POST', '/sessions', { studentName: 'Coin Tester', difficulty: 'easy', roleId: 'frontend-developer', chosen });
  assert.equal(wrongRole.status, 400);
  assert.equal(await balance(), 475, 'a refused choice takes nothing');

  const skipped = await call('POST', `/sessions/${picked.body.session.id}/skip`);
  assert.equal(skipped.status, 201);
  assert.notEqual(skipped.body.session.ticket.issueId, 'SS-101');
  assert.equal(await balance(), 465);
  const tasks = (await call('GET', '/tasks')).body.tasks;
  assert.ok(!tasks.some((task) => task.id === picked.body.session.id), 'a skipped ticket leaves My tasks');

  // With 15 coins left: one more skip, then the next is refused with the balance unchanged.
  await setBalance(15);
  const again = await call('POST', `/sessions/${skipped.body.session.id}/skip`);
  assert.equal(again.status, 201);
  const refused = await call('POST', `/sessions/${again.body.session.id}/skip`);
  assert.equal(refused.status, 402);
  assert.equal(refused.body.error.code, 'NOT_ENOUGH_COINS');
  assert.equal(await balance(), 5);

  // Solve the chosen ticket: same rules as everywhere, the tests decide.
  const id = picked.body.session.id;
  assert.equal((await call('POST', `/sessions/${id}/workspace`)).status, 201);
  const file = 'src/services/productService.js';
  const { body: original } = await call('GET', `/sessions/${id}/files/content?path=${file}`);
  const saved = await call('PUT', `/sessions/${id}/files/content`, { path: file, content: fs.readFileSync(solution, 'utf8'), baseHash: original.hash });
  assert.equal(saved.status, 200);
  const submitted = await call('POST', `/sessions/${id}/submission`);
  assert.equal(submitted.status, 201);
  const { coins, score } = submitted.body.session.result;
  assert.equal(score.correctness, 60);
  // 10 easy + 10 no hints + 5 first run; a streak needs three days.
  assert.equal(coins.total, 25);
  assert.equal(await balance(), 30);
  assert.equal((await call('POST', `/sessions/${id}/submission`)).status, 409, 'a ticket is submitted, and earns, once');

  const { body: record } = await call('GET', `/records/${submitted.body.session.result.recordId}`);
  assert.ok(!/"coins?"/.test(JSON.stringify(record)), 'coins are not part of the signed record');
  assert.equal(record.verified, true);
});

test('an unsolved ticket earns nothing', async () => {
  const before = await balance();
  const { body } = await call('POST', '/sessions', { studentName: 'Coin Tester', difficulty: 'hard', roleId: 'backend-developer' });
  await call('POST', `/sessions/${body.session.id}/workspace`);
  const submitted = await call('POST', `/sessions/${body.session.id}/submission`);
  assert.equal(submitted.body.session.result.coins, undefined);
  assert.equal(await balance(), before);
});

test('coins taken for something that then fails are given back', async () => {
  const { paidFor } = await import('../src/services/session.service.js');
  const { user } = (await call('GET', '/auth/me')).body;
  await call('POST', '/sessions', { studentName: 'Coin Tester', difficulty: 'easy', roleId: 'backend-developer' });
  const before = await balance();
  await assert.rejects(paidFor(user, 'skip', 'test', async () => { throw new Error('the work failed'); }), /the work failed/);
  assert.equal(await balance(), before);
});

test('a search by hand costs 30 coins, given back when it adds nothing', async () => {
  const request = { roleId: 'backend-developer', language: 'javascript' };
  await setBalance(20);
  assert.equal((await call('POST', '/discovery', request, null)).status, 401);
  const short = await call('POST', '/discovery', request);
  assert.equal(short.status, 402);
  assert.equal(await balance(), 20, 'a refused search takes nothing');

  await setBalance(40);
  const started = await call('POST', '/discovery', request);
  assert.equal(started.status, 202);
  // GitHub is not reachable in this test, so the search ends without a new project: the coins come back.
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const { run } = (await call('GET', `/discovery?${new URLSearchParams(request)}`)).body;
    if (!['queued', 'running'].includes(run.status)) break;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(await balance(), 40);
  const [last, before] = (await call('GET', '/coins')).body.entries;
  assert.deepEqual([before.reason, before.amount, last.reason, last.amount], ['search', -30, 'refund', 30], 'taken when it started, given back when it ended');
});

test('an account from before the 500 welcome gets the difference once', async () => {
  coinsCollection.save({ id: 'usr_early', balance: 20, entries: [], earnedFor: [], solvedDays: [] });
  assert.equal((await getWallet('usr_early')).balance, 470);
  assert.equal((await getWallet('usr_early')).balance, 470, 'only once');
});
