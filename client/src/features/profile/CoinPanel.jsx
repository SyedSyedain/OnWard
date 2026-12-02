import { useEffect } from 'react';
import CoinIcon from '../../components/coins/CoinIcon.jsx';
import { PRICES, useCoins } from '../../lib/coins.js';

const EARN = [
  ['Solve an easy, medium or hard ticket', '10 / 20 / 40'],
  ['Open source ticket', 'double'],
  ['No hints', '+10'],
  ['All tests pass on the first run', '+5'],
  ['Solve on 3 days in a row', '+15'],
];

const SPEND = [
  ['Skip a ticket for another', PRICES.skip],
  ['Choose the exact ticket', PRICES.pick],
  ['Search GitHub by hand', PRICES.search],
];

/**
 * The coin balance and its history. Coins come only from solved tickets (the first time each),
 * and never change a score or a work record. Signed-in students only.
 */
export default function CoinPanel({ user }) {
  const wallet = useCoins(user);

  // The bar's coin count links here.
  useEffect(() => {
    if (wallet && window.location.hash === '#coins') document.getElementById('coins')?.scrollIntoView({ block: 'start' });
  }, [wallet]);

  if (!user) {
    return (
      <section id="coins" className="rounded-2xl border border-line bg-paper-2 p-4">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold">
          <CoinIcon /> Coins
        </h2>
        <p className="mt-2 text-sm text-muted">Sign in to earn coins for solved tickets.</p>
      </section>
    );
  }

  return (
    <section id="coins" className="scroll-mt-24 rounded-2xl border border-line bg-paper-2 p-4">
      <header className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="font-display text-base font-semibold">Coins</h2>
        <span className="flex items-center gap-1.5 font-display text-2xl font-semibold tabular-nums">
          <CoinIcon size={22} />
          {wallet ? wallet.balance : '…'}
        </span>
      </header>

      <div className="grid gap-3 text-[13px]">
        <Rows title="Earn" rows={EARN} />
        <Rows title="Spend" rows={SPEND.map(([label, price]) => [label, String(price)])} />
        <p className="text-xs text-muted">Each ticket earns once. Coins never change a score or a work record.</p>
      </div>

      {wallet?.entries.length > 0 && (
        <>
          <h3 className="mt-4 mb-2 text-xs font-semibold tracking-wide text-muted uppercase">History</h3>
          <ol className="grid max-h-64 grid-cols-[minmax(0,1fr)] gap-1 overflow-y-auto pr-1 text-[13px]">
            {wallet.entries.map((entry) => (
              <li key={`${entry.at}${entry.reason}`} className="flex items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate" title={entry.detail}>
                  {entry.label}
                  {entry.detail && <span className="text-muted"> · {entry.detail}</span>}
                </span>
                <span className={`tabular-nums font-semibold ${entry.amount > 0 ? 'text-ok' : 'text-muted'}`}>
                  {entry.amount > 0 ? `+${entry.amount}` : entry.amount}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

function Rows({ title, rows }) {
  return (
    <div>
      <h3 className="mb-1 text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
      <dl className="grid gap-0.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <dt>{label}</dt>
            <dd className="tabular-nums font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
