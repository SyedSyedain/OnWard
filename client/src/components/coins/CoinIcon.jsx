/** A small gold coin with the OnWard arrow, drawn so it reads on dark and light backgrounds. */
export default function CoinIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <circle cx="12" cy="12" r="11" fill="var(--color-coin)" />
      <circle cx="12" cy="12" r="8.2" fill="none" stroke="var(--color-coin-rim)" strokeWidth="1.4" />
      <path d="M9 15.5 15 9.5M10.5 9.5H15V14" fill="none" stroke="var(--color-coin-ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
