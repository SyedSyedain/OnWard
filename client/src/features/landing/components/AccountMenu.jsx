import { ChevronDown, ListTodo, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from '../../../components/account/Avatar.jsx';
import CoinIcon from '../../../components/coins/CoinIcon.jsx';
import { useCoins } from '../../../lib/coins.js';
import { guestProfile, useProfile } from '../../../lib/profile.js';

/** The student's own pages behind one button in the top right: coins, My tasks and Profile. */
export default function AccountMenu() {
  const { user, profile: saved, history } = useProfile();
  const profile = saved ?? guestProfile(history);
  const wallet = useCoins(user);
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  // Closes on a click outside or Escape; Escape gives focus back to the button.
  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => !rootRef.current?.contains(event.target) && setOpen(false);
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    rootRef.current?.querySelector('[role="menuitem"]')?.focus();
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Arrow keys move between the three items.
  function moveFocus(event) {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const items = [...rootRef.current.querySelectorAll('[role="menuitem"]')];
    const at = items.indexOf(document.activeElement);
    items[(at + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  }

  const close = () => setOpen(false);

  return (
    <div ref={rootRef} className="account">
      <button
        ref={buttonRef}
        type="button"
        className="account__button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="account-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="account__avatar" aria-hidden="true">
          <Avatar name={profile.name} url={profile.avatarUrl} />
        </span>
        <span className="account__name">{user ? profile.name.split(' ')[0] : 'Guest'}</span>
        <ChevronDown className="account__chevron" aria-hidden="true" />
      </button>

      {open && (
        <div id="account-menu" role="menu" aria-label="Your pages" className="account__menu" onKeyDown={moveFocus}>
          <Link role="menuitem" to="/profile#coins" className="account__item" onClick={close}>
            <CoinIcon size={18} />
            Coins
            <span className="account__value">{wallet ? wallet.balance : user ? '…' : 'Sign in'}</span>
          </Link>
          <Link role="menuitem" to="/tasks" className="account__item" onClick={close}>
            <ListTodo aria-hidden="true" />
            My tasks
          </Link>
          <Link role="menuitem" to="/profile" className="account__item" onClick={close}>
            <UserRound aria-hidden="true" />
            Profile
          </Link>
        </div>
      )}
    </div>
  );
}
