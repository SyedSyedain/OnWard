import { Link } from 'react-router-dom';
import { ROLES } from '../../lib/constants.js';
import { openSignIn } from '../../lib/account.js';
import { guestProfile, useProfile } from '../../lib/profile.js';
import Avatar from '../account/Avatar.jsx';
import Mark from '../brand/Mark.jsx';

/** The dark OnWard bar above the briefing and results pages: logo, where you are, and the page's actions. */
export default function AppBar({ session, note, children }) {
  const { user, profile: saved, history } = useProfile();
  const profile = saved ?? guestProfile(history);
  const role = session ? (ROLES.find((item) => item.id === session.roleId)?.title ?? session.roleId) : null;

  return (
    <header className="sticky top-0 z-10 bg-ink font-ui text-paper-2 print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-md py-1 font-display text-lg font-semibold transition-transform duration-200 hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-accent"
          aria-label="OnWard home"
        >
          <Mark className="size-7" ringClassName="fill-paper-2" arrowClassName="fill-accent" />
          <span className="hidden sm:inline">OnWard</span>
        </Link>
        {session && (
          <>
            <span className="hidden h-7 w-px bg-ink-3 sm:block" aria-hidden />
            <p className="hidden min-w-0 flex-col leading-tight sm:flex">
              <span className="truncate text-[15px] font-medium">{session.simulationName}</span>
              <span className="truncate text-xs text-faint">{role}</span>
            </p>
          </>
        )}
        <span className="flex-1" />
        {note && (
          <span className="hidden rounded-full border border-ink-3 px-3 py-1 text-xs text-faint md:inline">{note}</span>
        )}
        {children}
        {!session && (
          <Link
            to="/open-source"
            className="bar-button"
          >
            Open source
          </Link>
        )}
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
          className="grid size-10 shrink-0 place-items-center rounded-full bg-paper-2 font-display text-sm font-semibold text-ink transition-transform duration-200 hover:scale-105 hover:bg-accent active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Avatar name={profile.name} url={profile.avatarUrl} />
        </Link>
      </div>
    </header>
  );
}
