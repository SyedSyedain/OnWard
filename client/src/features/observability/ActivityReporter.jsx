import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { observabilityApi } from '../../api/observabilityApi.js';

const STILL_HERE_MS = 20_000;
const STORAGE_KEY = 'onward.device';
export const DASHBOARD_PATH = '/observability';

const PAGES = [
  [/^\/$/, 'home'],
  [/^\/sessions\/[^/]+\/briefing\/?$/, 'briefing'],
  [/^\/sessions\/[^/]+\/workspace\/?$/, 'workspace'],
  [/^\/sessions\/[^/]+\/review\/?$/, 'review'],
  [/^\/records\/[^/]+\/?$/, 'record'],
  [/^\/tasks\/?$/, 'tasks'],
  [/^\/open-source\/?$/, 'open-source'],
  [/^\/profile\/?$/, 'profile'],
];
const pageOf = (pathname) => PAGES.find(([pattern]) => pattern.test(pathname))?.[1] ?? 'unknown';
const isDashboard = (pathname) => pathname.startsWith(DASHBOARD_PATH);

let device = null;
let reported = null;

/** A random name for this browser, so that it is counted once. It says nothing about the student. */
function deviceId() {
  if (device) return device;
  try {
    device = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage is blocked: the name lasts as long as the page.
  }
  if (!/^[\w-]{16,64}$/.test(device ?? '')) {
    device = [...crypto.getRandomValues(new Uint8Array(12))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    try {
      localStorage.setItem(STORAGE_KEY, device);
    } catch {
      // As above.
    }
  }
  return device;
}

/** Tells the monitoring which page was opened and that this device is still here. Watching the dashboard does not count. */
export default function ActivityReporter() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (reported !== pathname && !isDashboard(pathname)) observabilityApi.visit(deviceId(), pageOf(pathname));
    reported = pathname;
  }, [pathname]);

  useEffect(() => {
    if (isDashboard(pathname)) return undefined;
    const report = () => document.visibilityState === 'visible' && observabilityApi.visit(deviceId());
    const timer = setInterval(report, STILL_HERE_MS);
    document.addEventListener('visibilitychange', report);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', report);
    };
  }, [pathname]);

  return null;
}
