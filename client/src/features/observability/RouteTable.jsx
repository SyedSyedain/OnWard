import { formatCount, formatMs, formatPercent } from './format.js';

/** Where the requests went, the busiest first. */
export default function RouteTable({ routes }) {
  return (
    <section className="min-w-0 rounded-2xl border border-line bg-paper-2 p-4">
      <h2 className="mb-3 font-display text-base font-semibold">By action</h2>
      {routes.length === 0 ? (
        <p className="grid h-40 place-items-center rounded-xl bg-paper px-4 text-center text-sm text-muted">No requests in this time.</p>
      ) : (
        <div className="max-h-112 overflow-auto" tabIndex={0} role="region" aria-label="Requests by action">
          <table className="w-full min-w-[26rem] text-left text-sm">
            <thead className="sticky top-0 bg-paper-2 text-xs text-muted">
              <tr>
                <th className="w-full py-1.5 pr-3 font-medium">Action</th>
                {['Requests', 'Errors', 'Average', 'P95'].map((name) => (
                  <th key={name} className="whitespace-nowrap py-1.5 pl-3 text-right font-medium">{name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {routes.map((route) => (
                <tr key={`${route.method} ${route.route}`} className="border-t border-paper-3">
                  <td className="max-w-0 py-2 pr-3" title={`${route.method} ${route.route}`}>
                    <p className="truncate font-medium">{route.action}</p>
                    <p className="truncate font-mono text-xs text-muted">{route.method} {route.route}</p>
                  </td>
                  <td className="pl-3 text-right">{formatCount(route.requests)}</td>
                  <td className={`pl-3 text-right ${route.failed > 0 ? 'font-semibold text-bad' : 'text-muted'}`}>{route.failed > 0 ? formatPercent(route.errorRate) : '0%'}</td>
                  <td className="whitespace-nowrap pl-3 text-right">{formatMs(route.averageMs)}</td>
                  <td className="whitespace-nowrap pl-3 text-right">{formatMs(route.p95Ms)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
