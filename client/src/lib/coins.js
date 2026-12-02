/**
 * The signed-in student's coins, as the server last reported them. The server keeps the balance;
 * this only holds its latest answer so the bar, dialogs and profile agree.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { coinsApi } from '../api/coinsApi.js';

/** Shown before the server answers, and to guests. Match the server's PRICES. */
export const PRICES = Object.freeze({ skip: 10, pick: 25, search: 30 });

let state = { wallet: null, userId: null };
const listeners = new Set();

function update(changes) {
  state = { ...state, ...changes };
  listeners.forEach((listener) => listener());
}

/** Asks the server again; call after anything that earns or spends. Guests have no coins. */
export async function refreshCoins() {
  try {
    update({ wallet: await coinsApi.get() });
  } catch {
    update({ wallet: null });
  }
}

/** The wallet of `user` (null for guests), loaded once per account. */
export function useCoins(user) {
  const snapshot = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );
  const userId = user?.id ?? null;
  useEffect(() => {
    if (userId === state.userId) return;
    update({ userId, wallet: null });
    if (userId) refreshCoins();
  }, [userId]);
  return userId ? snapshot.wallet : null;
}
