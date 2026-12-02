import { Activity } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { ROLES } from '../../lib/constants.js';
import { openSignIn } from '../../lib/account.js';
import { guestProfile, useProfile } from '../../lib/profile.js';
import Avatar from '../account/Avatar.jsx';
import CoinCount from '../coins/CoinCount.jsx';
import HomeLink from './HomeLink.jsx';

/** The dark OnWard bar above the briefing and results pages: logo, where you are, and the page's actions. */
export default function AppBar({ session, note, children }) {
  const { user, profile: saved, history } = useProfile();
  const onDashboard = useLocation().pathname.startsWith('/observability');
  const profile = saved ?? guestProfile(history);
  const role = session ? (ROLES.find((item) => item.id === session.roleId)?.title ?? session.roleId) : null;

  return (
    <header className="sticky top-0 z-10 bg-ink font-ui text-paper-2 print:hidden">
      <div className="mx-auto flex h-(--bar-height) max-w-6xl items-center gap-3 px-4 sm:px-6">
        <HomeLink />
        {session && (
          <>
            <span className="hidden h-8 w-px bg-ink-3 sm:block" aria-hidden />
            <p className="hidden min-w-0 flex-col leading-tight sm:flex">
              <span className="truncate text-base font-semibold">{session.simulationName}</span>
              <span className="truncate text-[13px] text-paper-3/70">{role}</span>
            </p>
          </>
        )}
        <span className="flex-1" />
        {note && (
          <span className="hidden rounded-full bg-ink-2 px-4 py-1.5 text-sm text-paper-3 2xl:inline">{note}</span>
        )}
        {children}
        {!onDashboard && (
          <Link to="/observability" className="bar-button" title="Live monitoring">
            <Activity aria-hidden />
            <span className="max-sm:sr-only">Monitoring</span>
          </Link>
        )}
        {!session && (
          <Link
            to="/open-source"
            className="bar-button"
          >
            Open source
          </Link>
        )}
        <CoinCount user={user} />
        {user && (
          <Link
            to="/tasks"
            className="bar-button"
          >
            My tasks
          </Link>
        )}
        {!user && (
          <button
            type="button"
            onClick={() => openSignIn()}
            className="bar-button max-sm:hidden"
          >
            Sign in
          </button>
        )}
        <Link
          to="/profile"
          title={`${profile.name}: your profile`}
          aria-label="Your profile"
          className="grid size-(--bar-button) shrink-0 place-items-center rounded-full bg-paper-2 font-display text-base font-semibold text-ink ring-2 ring-ink-3 transition-transform duration-200 hover:scale-105 hover:bg-accent active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Avatar name={profile.name} url={profile.avatarUrl} />
        </Link>
      </div>
    </header>
  );
}
