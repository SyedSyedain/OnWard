import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { NAV_LINKS } from '../content.js';
import Mark from '../../../components/brand/Mark.jsx';
import CoinCount from '../../../components/coins/CoinCount.jsx';
import { useProfile } from '../../../lib/profile.js';

/** Two small floating pills, fixed so they travel with the scroll: the sections in the middle, the student's pages on the right. */
export default function LandingNav({ inert }) {
  const [raised, setRaised] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const { user } = useProfile();

  useEffect(() => {
    const onScroll = () => setRaised(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header className={`nav ${raised ? 'is-raised' : ''}`} inert={inert}>
        <div className="nav__bar nav__bar--links">
          <a href="#top" className="wordmark" aria-label="OnWard, back to top">
            <LandingMark />
            OnWard
          </a>
          <nav aria-label="Sections" className="nav__links">
            {NAV_LINKS.map((link) => (
              <a key={link.id} href={`#${link.id}`} aria-current={activeId === link.id ? 'true' : undefined}>
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      {/* The student's own pages sit apart, in the top right corner. */}
      <nav className={`nav nav--side ${raised ? 'is-raised' : ''}`} aria-label="Your pages" inert={inert}>
        <div className="nav__bar nav__bar--side">
          <Link to="/observability" className="key key--small nav__resume nav__monitoring">
            Monitoring
          </Link>
          <CoinCount user={user} className="key key--small nav__resume nav__coins" />
          <Link to="/tasks" className="key key--small nav__resume">
            My tasks
          </Link>
          <Link to="/profile" className="key key--small nav__resume">
            Profile
          </Link>
        </div>
      </nav>
    </>
  );
}

/** The OnWard mark, styled for the landing page. */
export function LandingMark() {
  return <Mark className="wordmark__mark" ringClassName="mark__ring" arrowClassName="mark__arrow" />;
}
