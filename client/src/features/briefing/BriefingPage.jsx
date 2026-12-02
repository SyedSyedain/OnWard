import { ArrowRight, Loader2, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { sessionsApi } from '../../api/sessionsApi.js';
import CoinIcon from '../../components/coins/CoinIcon.jsx';
import AppBar from '../../components/layout/AppBar.jsx';
import { PRICES, refreshCoins, useCoins } from '../../lib/coins.js';
import { useProfile } from '../../lib/profile.js';
import PageState from '../../components/ui/PageState.jsx';
import { useSession } from '../../hooks/useSession.js';
import { pathForSession } from '../../lib/sessionRoutes.js';
import ManagerChat from '../codespace/components/ManagerChat.jsx';
import TicketCard from './TicketCard.jsx';

/**
 * Step one of a simulation: read the ticket, ask the manager about anything unclear,
 * then move into the Codespace, where the ticket and this conversation carry on.
 */
export default function BriefingPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { session, setSession, error } = useSession(sessionId);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState(null);
  const [skipping, setSkipping] = useState(false);
  const { user } = useProfile();
  const wallet = useCoins(user);

  if (!session) return <PageState error={error} />;
  if (session.status !== 'briefing') return <Navigate to={pathForSession(session)} replace />;

  async function startWorking() {
    setStarting(true);
    setStartError(null);
    try {
      const { session: updated } = await sessionsApi.startWork(session.id);
      navigate(pathForSession(updated));
    } catch (failure) {
      setStartError(failure.message);
      setStarting(false);
    }
  }

  // Only the account that owns the ticket can swap it, and only before work starts.
  const canSkip = Boolean(user && session.owned);

  async function skip() {
    if (!window.confirm(`Swap this ticket for another ${session.ticket.difficulty} one? This takes ${PRICES.skip} coins.`)) return;
    setSkipping(true);
    setStartError(null);
    try {
      const { session: next } = await sessionsApi.skip(session.id);
      refreshCoins();
      navigate(pathForSession(next), { replace: true });
    } catch (failure) {
      setStartError(failure.message);
    } finally {
      setSkipping(false);
    }
  }

  const startButton = (label, className = '') => (
    <button
      type="button"
      onClick={startWorking}
      disabled={starting}
      className={`bar-button bar-button--primary font-ui ${className}`}
    >
      {label}
      {starting ? <Loader2 className="animate-spin" aria-hidden /> : <ArrowRight aria-hidden />}
    </button>
  );

  return (
    <div className="min-h-dvh bg-paper lg:flex lg:h-dvh lg:flex-col">
      <AppBar session={session} note="Briefing">
        {canSkip && (
          <button
            type="button"
            onClick={skip}
            disabled={skipping || starting || (wallet !== null && wallet.balance < PRICES.skip)}
            title={wallet && wallet.balance < PRICES.skip ? `Skipping needs ${PRICES.skip} coins` : 'Get a different ticket'}
            className="bar-button bar-button--line font-ui"
          >
            {skipping ? <Loader2 className="animate-spin" aria-hidden /> : <Shuffle aria-hidden />}
            <span className="max-sm:sr-only">Skip</span>
            <CoinIcon size={16} />
            {PRICES.skip}
          </button>
        )}
        {startButton('Start working')}
      </AppBar>

      <main className="mx-auto grid w-full max-w-6xl items-start gap-5 px-4 py-5 sm:px-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-stretch">
        <section className="flex min-h-0 flex-col overflow-hidden rounded-[32px] border border-line bg-paper-2">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <TicketCard ticket={session.ticket} />
          </div>
          {startError && (
            <p role="alert" className="border-t border-line bg-bad-soft px-6 py-3 font-ui text-[13px] text-bad">
              {startError}
            </p>
          )}
        </section>

        <section
          aria-label="Conversation with your Engineering Manager"
          className="flex h-[520px] flex-col lg:h-auto lg:min-h-0"
        >
          <ManagerChat
            session={session}
            onSessionChange={setSession}
            empty="Ask about users, priority or scope. The code is yours to read."
          />
        </section>
      </main>
    </div>
  );
}
