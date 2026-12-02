import { useState } from 'react';
import { FileText } from 'lucide-react';
import { formatMs, formatTime } from './format.js';

const VIEWS = [
  { id: 'all', label: 'All', keep: () => true },
  { id: 'failed', label: 'Failed', keep: (entry) => entry.status >= 400 },
  { id: 'page', label: 'Pages', keep: (entry) => entry.type === 'page' },
];
const KINDS = { desktop: 'Desktop', phone: 'Phone', tablet: 'Tablet', vscode: 'VS Code', other: 'Other' };

/** Everything the app was just asked to do, newest first. */
export default function ActivityLog({ log }) {
  const [view, setView] = useState('all');
  const entries = log.filter(VIEWS.find((item) => item.id === view).keep);

  return (
    <section className="flex min-w-0 flex-col rounded-2xl border border-line bg-paper-2 p-4">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold">Live activity</h2>
        <div className="flex rounded-full bg-paper-3 p-0.5" role="group" aria-label="Show in the log">
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={view === item.id}
              onClick={() => setView(item.id)}
              className={`rounded-full px-3 py-1 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent ${view === item.id ? 'bg-paper-2 text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>
      {entries.length === 0 ? (
        <p className="grid h-40 place-items-center rounded-xl bg-paper px-4 text-center text-sm text-muted">
          {view === 'failed' ? 'No failed requests.' : 'Nothing yet. Use OnWard in another tab and it shows here.'}
        </p>
      ) : (
        <ol className="max-h-112 overflow-y-auto" tabIndex={0} aria-label="Live activity">
          {entries.map((entry) => (
            <li key={entry.id} className="grid grid-cols-[4.25rem_minmax(0,1fr)_auto] items-center gap-3 border-t border-paper-3 py-2 text-sm first:border-t-0 motion-safe:animate-[fade-in_600ms_ease-out]">
              <time className="text-xs tabular-nums text-muted" dateTime={new Date(entry.at).toISOString()}>{formatTime(entry.at, true)}</time>
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{entry.action}</p>
                <p className="truncate text-xs text-muted">
                  {entry.type === 'request' && <span className="font-mono">{entry.method} {entry.route}</span>}
                  {entry.type === 'page' && 'Page view'}
                  {entry.device !== null && ` · Device ${entry.device}${KINDS[entry.kind] ? `, ${KINDS[entry.kind]}` : ''}`}
                </p>
              </div>
              <div className="flex items-center gap-2.5 text-right">
                {entry.type === 'request' && <span className="text-xs tabular-nums text-muted">{formatMs(entry.ms)}</span>}
                <Status entry={entry} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Status({ entry }) {
  const base = 'grid h-6 min-w-12 place-items-center rounded-md px-1.5 text-xs font-semibold tabular-nums';
  if (entry.type === 'page') return <span className={`${base} bg-paper-3 text-ink-2`}><FileText className="size-3.5" aria-label="Page" /></span>;
  if (entry.status === null) return <span className={`${base} bg-paper-3 text-ink-2`} title="The browser stopped waiting for the answer">left</span>;
  if (entry.status >= 500) return <span className={`${base} bg-bad text-paper-2`} title="Server error">{entry.status}</span>;
  if (entry.status >= 400) return <span className={`${base} bg-bad-soft text-bad`} title="Refused request">{entry.status}</span>;
  return <span className={`${base} bg-ok-soft text-ok`}>{entry.status}</span>;
}
