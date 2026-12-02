export const formatMs = (ms) => {
  if (ms === null || ms === undefined) return '–';
  if (ms >= 10_000) return `${Math.round(ms / 1000)} s`;
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)} s`;
  if (ms < 10) return `${ms.toFixed(1)} ms`;
  return `${Math.round(ms)} ms`;
};
export const formatPercent = (value) => (value === null ? '–' : `${value}%`);
export const formatCount = (value) => value.toLocaleString('en-IN');
export const plural = (count, one, many = `${one}s`) => `${formatCount(count)} ${count === 1 ? one : many}`;
export const formatTime = (at, seconds = false) =>
  new Date(at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, ...(seconds && { second: '2-digit' }) });

export function formatDuration(seconds) {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return hours < 48 ? `${hours} h ${minutes % 60} min` : `${Math.floor(hours / 24)} days`;
}

/** A round number at or above the largest value, for the top of a chart. */
export function niceTop(value, least) {
  const wanted = Math.max(value, least);
  const step = 10 ** Math.floor(Math.log10(wanted));
  return [1, 2, 4, 5, 10].map((factor) => factor * step).find((top) => top >= wanted);
}
