import { useEffect, useState } from 'react';
import { observabilityApi } from '../../api/observabilityApi.js';

export const REFRESH_MS = 2_000;

/** The latest measurements, asked for every two seconds while the page is visible. */
export function useMetrics(minutes) {
  const [state, setState] = useState({ data: null, error: null });

  useEffect(() => {
    let stopped = false;
    let timer = null;
    let asking = false;

    async function ask() {
      clearTimeout(timer);
      if (stopped || asking || document.visibilityState === 'hidden') return;
      asking = true;
      try {
        const data = await observabilityApi.metrics(minutes);
        if (!stopped) setState({ data, error: null });
      } catch (error) {
        // What was measured last stays on the page, marked as old.
        if (!stopped) setState((current) => ({ ...current, error }));
      }
      asking = false;
      if (!stopped) timer = setTimeout(ask, REFRESH_MS);
    }

    ask();
    document.addEventListener('visibilitychange', ask);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', ask);
    };
  }, [minutes]);

  return state;
}
