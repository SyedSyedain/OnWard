import { useEffect, useState } from 'react';
import { Activity, CircleCheck, Gauge, MonitorSmartphone, TriangleAlert } from 'lucide-react';
import AppBar from '../../components/layout/AppBar.jsx';
import ActivityLog from './ActivityLog.jsx';
import RouteTable from './RouteTable.jsx';
import { LatencyChart, MinuteTable, TrafficChart } from './charts.jsx';
import { formatCount, formatDuration, formatMs, formatPercent, formatTime, plural } from './format.js';
import { REFRESH_MS, useMetrics } from './useMetrics.js';

const RANGES = [5, 15, 30, 60];
const KINDS = { desktop: 'desktop', phone: 'phone', tablet: 'tablet', vscode: 'VS Code', other: 'other' };
const STORAGE = { mongodb: 'Database connected', files: 'Files on the server', unavailable: 'Not connected' };
const AI = { openai: 'OpenAI', gemini: 'Gemini', fallback: 'Prepared answers' };

/** What OnWard is doing right now: traffic, errors, response times and who is using it. */
export default function ObservabilityPage() {
  const [minutes, setMinutes] = useState(15);
  const { data, error } = useMetrics(minutes);

  useEffect(() => {
    const before = document.title;
    document.title = 'Live monitoring · OnWard';
    return () => {
      document.title = before;
    };
  }, []);

  return (
    <div className="min-h-dvh bg-paper font-ui text-ink">
      <AppBar note="Live monitoring" />
      <main className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] gap-4 px-4 py-5 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight">Live monitoring</h1>
            <LiveState data={data} error={error} />
          </div>
          <div className="flex rounded-full bg-paper-3 p-1" role="group" aria-label="Time shown">
            {RANGES.map((range) => (
              <button
                key={range}
                type="button"
                aria-pressed={minutes === range}
                onClick={() => setMinutes(range)}
                className={`rounded-full px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent ${minutes === range ? 'bg-paper-2 text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
              >
                {range} min
              </button>
            ))}
          </div>
        </header>
        {data ? <Dashboard data={data} /> : <p className="grid h-64 place-items-center rounded-2xl border border-line bg-paper-2 text-sm text-muted">{error ? 'Waiting for the server…' : 'Measuring…'}</p>}
      </main>
    </div>
  );
}

function LiveState({ data, error }) {
  if (error) {
    return (
      <p className="mt-1 flex items-center gap-2 text-sm text-bad" role="status">
        <TriangleAlert className="size-4" aria-hidden />
        Connection lost, trying again.{data && ` Last numbers from ${formatTime(data.at, true)}.`}
      </p>
    );
  }
  return (
    <p className="mt-1 flex items-center gap-2 text-sm text-muted">
      <span className="relative flex size-2.5" aria-hidden>
        <span className="absolute size-full rounded-full bg-ok opacity-60 motion-safe:animate-ping" />
        <span className="size-2.5 rounded-full bg-ok" />
      </span>
      Live, every {REFRESH_MS / 1000} seconds{data && `. Updated ${formatTime(data.at, true)}`}
    </p>
  );
}

function Dashboard({ data }) {
  const { lastMinute, range, total, active, minutes, perMinute } = data;
  const kinds = Object.entries(active.kinds).map(([kind, count]) => `${count} ${KINDS[kind]}`).join(', ');

  return (
    <>
      <Health data={data} />
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Main numbers">
        <Tile icon={Activity} label="Requests per minute" value={formatCount(lastMinute.requests)} detail="in the last 60 seconds">
          {formatCount(range.requests)} in {minutes} min · {formatCount(total.requests)} since start
        </Tile>
        <Tile icon={TriangleAlert} label="Error rate" value={formatPercent(range.errorRate)} bad={range.failed > 0} detail={`${formatCount(range.failed)} failed of ${formatCount(range.requests)}`}>
          {formatCount(range.clientErrors)} refused (4xx) · {formatCount(range.serverErrors)} server (5xx)
        </Tile>
        <Tile icon={Gauge} label="Average response time" value={formatMs(range.averageMs)} detail={<>P95 <strong className="font-semibold text-ink">{formatMs(range.p95Ms)}</strong></>}>
          over {plural(range.requests, 'request')} in {minutes} min
        </Tile>
        <Tile icon={MonitorSmartphone} label="Active devices" value={formatCount(active.devices)} detail={kinds || 'no one right now'}>
          {plural(active.users, 'signed-in user')} · seen in the last {active.windowSeconds / 60} min
        </Tile>
      </section>
      {data.incomplete && <p className="rounded-lg bg-warn-soft p-3 text-sm">There was more traffic than fits in memory, so the oldest part of this time is missing.</p>}
      <section className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-2xl border border-line bg-paper-2 p-4"><TrafficChart points={perMinute} /></div>
        <div className="min-w-0 rounded-2xl border border-line bg-paper-2 p-4"><LatencyChart points={perMinute} /></div>
      </section>
      <section className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-2">
        <ActivityLog log={data.log} />
        <RouteTable routes={data.routes} />
      </section>
      <MinuteTable points={perMinute} />
      <p className="text-xs leading-relaxed text-muted">
        Every number is measured from real requests to OnWard since the server started at {formatTime(data.startedAt)}. Failed means answered with 4xx or 5xx.
        This page’s own requests and the host’s health checks are left out. {plural(total.pages, 'page view')} and {plural(total.cancelled, 'request')} the browser
        stopped waiting for are counted apart. No names, ids or code are kept here.
      </p>
    </>
  );
}

function Tile({ icon: Icon, label, value, detail, bad = false, children }) {
  return (
    <div className="rounded-2xl border border-line bg-paper-2 p-4">
      <p className="flex items-center justify-between gap-2 text-sm text-muted">
        {label}
        <Icon className={`size-4 ${bad ? 'text-bad' : 'text-faint'}`} aria-hidden />
      </p>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
        <span className="font-display text-3xl font-extrabold tracking-tight">{value}</span>
        <span className="text-sm text-muted">{detail}</span>
      </p>
      <p className="mt-2 border-t border-paper-3 pt-2 text-xs text-muted">{children}</p>
    </div>
  );
}

/** The app as a whole, then the parts it depends on. */
function Health({ data }) {
  const { lastMinute, server } = data;
  const problem =
    server.storage === 'unavailable' ? 'Storage is not connected'
    : lastMinute.serverErrors > 0 ? `${plural(lastMinute.serverErrors, 'server error')} in the last minute`
    : null;
  const parts = [
    ['Uptime', formatDuration(server.uptimeSeconds)],
    ['Memory', `${server.memoryMb} MB`],
    ['Server delay', server.loopDelayMs === null ? '–' : formatMs(server.loopDelayMs)],
    ['Storage', STORAGE[server.storage]],
    ['AI', AI[server.ai] ?? server.ai],
  ];
  return (
    <section className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-2xl border border-line bg-paper-2 px-4 py-3" aria-label="Health">
      <p className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${problem ? 'bg-bad-soft text-bad' : 'bg-ok-soft text-ok'}`} role="status">
        {problem ? <TriangleAlert className="size-4" aria-hidden /> : <CircleCheck className="size-4" aria-hidden />}
        {problem ?? 'Healthy'}
      </p>
      <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
        {parts.map(([name, value]) => (
          <div key={name} className="flex items-baseline gap-2">
            <dt className="text-muted">{name}</dt>
            <dd className="font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
