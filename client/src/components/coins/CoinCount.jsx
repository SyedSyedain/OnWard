import { Link } from 'react-router-dom';
import { useCoins } from '../../lib/coins.js';
import CoinIcon from './CoinIcon.jsx';

/** The balance in the top bar, for signed-in students. Opens the coin history on the profile. */
export default function CoinCount({ user, className = 'bar-button' }) {
  const wallet = useCoins(user);
  if (!user || !wallet) return null;
  return (
    <Link to="/profile#coins" className={className} title="Your coins: what you earned and spent">
      <CoinIcon />
      <span className="tabular-nums">{wallet.balance}</span>
      <span className="sr-only">coins</span>
    </Link>
  );
}
