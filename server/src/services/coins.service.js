/**
 * Coins: a reward for solved tickets, spent on choices that cost OnWard something.
 *
 * Coins never touch a score, a test result or a work record: those stay decided by tests alone.
 * One wallet per account holds the balance and every earn and spend, so the balance can be checked.
 * Guests have no wallet.
 */

import { AppError } from '../lib/AppError.js';
import { loading } from '../middleware/storage.js';
import { coinsCollection } from '../store/index.js';

/** A new account starts with enough to try everything a few times. */
export const WELCOME = 500;
/** What wallets made before the welcome was raised were given. */
const FIRST_WELCOME = 50;

export const PRICES = Object.freeze({
  skip: 10,
  // An exact ticket, OnWard or open source. A random one is free.
  pick: 25,
  search: 30,
});

const SOLVE = Object.freeze({ easy: 10, medium: 20, hard: 40 });
const NO_HINTS = 10;
const FIRST_RUN = 5;
const STREAK = 15;
const STREAK_DAYS = 3;
/** Solving many easy tickets in a day stops paying after this. */
const DAILY_LIMIT = 200;
/** The history shown and kept; the balance itself is never trimmed. */
const KEEP_ENTRIES = 200;

const REASONS = Object.freeze({
  welcome: 'Welcome to OnWard',
  solve: 'Solved a ticket',
  skip: 'Skipped a ticket',
  pick: 'Chose a ticket',
  search: 'Searched GitHub',
  refund: 'Refund',
});

/** Days are counted in India time, where OnWard's students are. */
const dayOf = (date = new Date()) => date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

export const loadWallet = (userId) => loading(() => coinsCollection.load(userId));

/** The wallet, made on first use with the welcome coins. */
function wallet(userId) {
  const existing = coinsCollection.get(userId);
  if (existing) return topUp(existing);
  const fresh = { id: userId, balance: 0, entries: [], earnedFor: [], solvedDays: [], welcomed: WELCOME };
  add(fresh, { amount: WELCOME, reason: 'welcome' });
  return coinsCollection.save(fresh);
}

/** A wallet from before the welcome was raised gets the difference, once. */
function topUp(existing) {
  const welcomed = existing.welcomed ?? FIRST_WELCOME;
  if (welcomed >= WELCOME) return existing;
  add(existing, { amount: WELCOME - welcomed, reason: 'welcome', detail: `the welcome is now ${WELCOME}` });
  existing.welcomed = WELCOME;
  return coinsCollection.save(existing);
}

function add(target, { amount, reason, detail, sessionId }) {
  target.balance += amount;
  target.entries.unshift({
    at: new Date().toISOString(),
    amount,
    reason,
    label: REASONS[reason],
    ...(detail && { detail }),
    ...(sessionId && { sessionId }),
  });
  target.entries = target.entries.slice(0, KEEP_ENTRIES);
}

export async function getWallet(userId) {
  await loadWallet(userId);
  return toPublicWallet(wallet(userId));
}

export function toPublicWallet({ balance, entries }) {
  return { balance, entries: entries.slice(0, 50), prices: PRICES };
}

/**
 * Takes the price of `what`, or refuses with the balance unchanged.
 * Get and save run without a pause between them, so two requests cannot both spend the same coins.
 */
export function spend(userId, what, { detail, sessionId } = {}) {
  const current = wallet(userId);
  const price = PRICES[what];
  if (current.balance < price) {
    throw new AppError(
      402,
      'NOT_ENOUGH_COINS',
      `This needs ${price} coins and you have ${current.balance}. Solve a ticket to earn more.`,
    );
  }
  add(current, { amount: -price, reason: what, detail, sessionId });
  return coinsCollection.save(current);
}

/** Gives back coins taken for something that then could not happen. */
export function refund(userId, what, detail) {
  const current = wallet(userId);
  add(current, { amount: PRICES[what], reason: 'refund', detail });
  return coinsCollection.save(current);
}

/**
 * Coins for a submission. Only a solved ticket earns, and only the first time that ticket is solved.
 * @returns {{ total: number, parts: { label: string, amount: number }[] } | null}
 */
export function earnForSubmission(session, testResult, openSource) {
  if (!session.ownerId || !testResult.allPassed) return null;
  const current = wallet(session.ownerId);
  const ticketKey = `${session.simulationId}:${session.issueId}`;
  if (current.earnedFor.includes(ticketKey)) return { total: 0, parts: [], already: true };

  const difficulty = session.ticket.difficulty;
  const parts = [{ label: `Solved ${difficulty === 'easy' ? 'an' : 'a'} ${difficulty} ticket`, amount: SOLVE[difficulty] ?? SOLVE.easy }];
  if (openSource) parts.push({ label: 'Open source ticket', amount: parts[0].amount });
  if (session.hintLevel === 0) parts.push({ label: 'No hints', amount: NO_HINTS });
  // Every run before this one, then the submission's own.
  const firstRun = session.testRuns[0];
  if (firstRun ? firstRun.totalCount > 0 && firstRun.passedCount === firstRun.totalCount : true) {
    parts.push({ label: 'Passed on the first run', amount: FIRST_RUN });
  }

  const today = dayOf();
  const days = new Set([...current.solvedDays, today]);
  const streak = Array.from({ length: STREAK_DAYS }, (_, back) => dayOf(new Date(Date.now() - back * 86_400_000)));
  const streakNow = streak.every((day) => days.has(day)) && !current.solvedDays.includes(today);
  if (streakNow) parts.push({ label: `${STREAK_DAYS}-day streak`, amount: STREAK });

  const earnedToday = current.entries
    .filter((entry) => entry.reason === 'solve' && dayOf(new Date(entry.at)) === today)
    .reduce((sum, entry) => sum + entry.amount, 0);
  const total = Math.max(0, Math.min(parts.reduce((sum, part) => sum + part.amount, 0), DAILY_LIMIT - earnedToday));

  current.earnedFor.push(ticketKey);
  current.solvedDays = [...days].sort().slice(-30);
  if (total > 0) add(current, { amount: total, reason: 'solve', detail: session.ticket.title, sessionId: session.id });
  coinsCollection.save(current);
  return { total, parts, ...(total === 0 && { limitReached: true }) };
}
