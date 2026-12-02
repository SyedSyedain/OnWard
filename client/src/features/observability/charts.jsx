import { useLayoutEffect, useRef, useState } from 'react';
import { formatCount, formatMs, formatPercent, formatTime, niceTop } from './format.js';

export const COLORS = { ok: '#2a78d6', failed: '#c8102e', average: '#2a78d6', p95: '#e8590c' };

const HEIGHT = 190;
const LEFT = 46;
const TOP = 10;
const BOTTOM = 24;
const PLOT = HEIGHT - TOP - BOTTOM;

/** Answered and failed requests, one column for each minute. */
export function TrafficChart({ points }) {
  const top = niceTop(Math.max(...points.map((point) => point.requests)), 4);
  return (
    <Frame
      label="Requests per minute"
      points={points}
      top={top}
      format={formatCount}
      keys={[
        { name: 'Succeeded', color: COLORS.ok },
        { name: 'Failed', color: COLORS.failed },
      ]}
      rows={(point) => [
        { name: 'succeeded', color: COLORS.ok, value: formatCount(point.requests - point.failed) },
        { name: 'failed', color: COLORS.failed, value: formatCount(point.failed) },
      ]}
    >
      {({ slot, x, y, active }) => {
        const width = Math.min(24, Math.max(2, slot - 2));
        return points.map((point, index) => {
          const succeeded = point.requests - point.failed;
          const split = y(succeeded);
          const gap = succeeded > 0 && point.failed > 0 ? 2 : 0;
          const left = x(index) - width / 2;
          return (
            <g key={point.start} opacity={active === null || active === index ? 1 : 0.55}>
              {succeeded > 0 && <Column x={left} y={split} width={width} height={y(0) - split} rounded={point.failed === 0} fill={COLORS.ok} />}
              {point.failed > 0 && (
                <Column x={left} y={y(point.requests)} width={width} height={Math.max(2, split - gap - y(point.requests))} rounded fill={COLORS.failed} />
              )}
            </g>
          );
        });
      }}
    </Frame>
  );
}

/** Average and P95 response time. A minute without requests has no time, so the line stops there. */
export function LatencyChart({ points }) {
  // The average can be above the P95 when one request was very slow.
  const top = niceTop(Math.max(...points.map((point) => Math.max(point.p95Ms ?? 0, point.averageMs ?? 0))), 10);
  return (
    <Frame
      label="Response time per minute"
      points={points}
      top={top}
      format={formatMs}
      line
      keys={[
        { name: 'Average', color: COLORS.average },
        { name: 'P95', color: COLORS.p95 },
      ]}
      rows={(point) => [
        { name: 'P95', color: COLORS.p95, value: formatMs(point.p95Ms) },
        { name: 'average', color: COLORS.average, value: formatMs(point.averageMs) },
      ]}
    >
      {({ x, y, active }) => (
        <>
          {active !== null && <line x1={x(active)} x2={x(active)} y1={TOP} y2={TOP + PLOT} className="stroke-line" />}
          <Series points={points} field="p95Ms" color={COLORS.p95} x={x} y={y} active={active} />
          <Series points={points} field="averageMs" color={COLORS.average} x={x} y={y} active={active} />
        </>
      )}
    </Frame>
  );
}

function Series({ points, field, color, x, y, active }) {
  const runs = [];
  points.forEach((point, index) => {
    if (point[field] === null) return;
    const before = runs.at(-1);
    if (before?.at(-1) === index - 1) before.push(index);
    else runs.push([index]);
  });
  const last = runs.at(-1)?.at(-1);
  const dots = new Set([...runs.filter((run) => run.length === 1).map(([index]) => index), last, active]);
  return (
    <g>
      {runs.map((run) => (
        <polyline key={run[0]} points={run.map((index) => `${x(index)},${y(points[index][field])}`).join(' ')} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {[...dots]
        .filter((index) => index !== null && index !== undefined && points[index] && points[index][field] !== null)
        .map((index) => (
          <circle key={index} cx={x(index)} cy={y(points[index][field])} r="4" fill={color} strokeWidth="2" className="stroke-paper-2" />
        ))}
    </g>
  );
}

function Column({ x, y, width, height, rounded, fill }) {
  const r = rounded ? Math.min(4, width / 2, height) : 0;
  return <path fill={fill} d={`M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`} />;
}

/** The axes, the key and the reading under the pointer, which both charts share. */
function Frame({ label, points, top, format, keys, rows, line = false, children }) {
  const box = useRef(null);
  const [width, setWidth] = useState(600);
  const [active, setActive] = useState(null);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const slot = Math.max(0, width - LEFT) / points.length;
  const x = (index) => LEFT + slot * (index + 0.5);
  const y = (value) => TOP + PLOT * (1 - value / top);
  const shown = active !== null && active < points.length ? active : null;
  const point = shown === null ? null : points[shown];
  const every = Math.ceil(points.length / Math.max(2, Math.min(6, Math.floor(width / 90))));

  const follow = (event) => {
    const at = event.clientX - box.current.getBoundingClientRect().left - LEFT;
    setActive(at < 0 ? null : Math.min(points.length - 1, Math.floor(at / slot)));
  };
  const step = (event) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setActive((current) => Math.min(points.length - 1, Math.max(0, (current ?? points.length - 1) + move)));
  };

  return (
    <figure>
      <figcaption className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="font-display text-base font-semibold">{label}</span>
        <span className="flex gap-4 text-xs text-muted">
          {keys.map((key) => (
            <span key={key.name} className="flex items-center gap-1.5">
              <span className={line ? 'h-0.5 w-4 rounded' : 'size-2.5 rounded-sm'} style={{ background: key.color }} aria-hidden />
              {key.name}
            </span>
          ))}
        </span>
      </figcaption>
      <div
        ref={box}
        className="relative rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        tabIndex={0}
        role="img"
        aria-label={`${label}. Use the arrow keys to read each minute, or open the table below.`}
        onPointerMove={follow}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={step}
      >
        <svg width={width} height={HEIGHT} className="block max-w-full" aria-hidden>
          {[0, 0.5, 1].map((part) => (
            <g key={part}>
              <line x1={LEFT} x2={width} y1={y(top * part)} y2={y(top * part)} className="stroke-paper-3" />
              <text x={LEFT - 8} y={y(top * part) + 4} textAnchor="end" className="fill-muted text-[11px] tabular-nums">
                {part === 0 ? '0' : format(top * part)}
              </text>
            </g>
          ))}
          {points.map((item, index) =>
            (points.length - 1 - index) % every === 0 ? (
              <text key={item.start} x={Math.min(x(index), width - 16)} y={HEIGHT - 6} textAnchor="middle" className="fill-muted text-[11px] tabular-nums">
                {index === points.length - 1 ? 'now' : formatTime(item.start)}
              </text>
            ) : null,
          )}
          {children({ slot, x, y, active: shown })}
        </svg>
        {point && (
          <div
            className="pointer-events-none absolute top-0 z-10 rounded-lg border border-line bg-paper-2 px-3 py-2 text-xs shadow-[0_10px_24px_-14px_var(--color-ink)]"
            style={x(shown) > width / 2 ? { right: width - x(shown) + 14 } : { left: x(shown) + 14 }}
          >
            <p className="mb-1 whitespace-nowrap text-muted">{formatTime(point.start)}</p>
            {rows(point).map((row) => (
              <p key={row.name} className="flex items-center gap-2 whitespace-nowrap">
                <span className="h-0.5 w-3 rounded" style={{ background: row.color }} aria-hidden />
                <span className="font-semibold tabular-nums text-ink">{row.value}</span>
                <span className="text-muted">{row.name}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </figure>
  );
}

/** The same numbers as the charts, as text. */
export function MinuteTable({ points }) {
  return (
    <details className="rounded-2xl border border-line bg-paper-2 px-4 py-3 text-sm">
      <summary className="cursor-pointer text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">Show the charts as a table</summary>
      <div className="mt-3 max-h-80 overflow-auto">
        <table className="w-full min-w-md text-left tabular-nums">
          <thead className="sticky top-0 bg-paper-2 text-xs text-muted">
            <tr>
              {['Minute', 'Requests', 'Failed', 'Error rate', 'Average', 'P95'].map((name) => (
                <th key={name} className="py-1.5 pr-4 font-medium">{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...points].reverse().map((point) => (
              <tr key={point.start} className="border-t border-paper-3">
                <td className="py-1.5 pr-4">{formatTime(point.start)}</td>
                <td className="pr-4">{formatCount(point.requests)}</td>
                <td className="pr-4">{formatCount(point.failed)}</td>
                <td className="pr-4">{formatPercent(point.errorRate)}</td>
                <td className="pr-4">{formatMs(point.averageMs)}</td>
                <td className="pr-4">{formatMs(point.p95Ms)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
