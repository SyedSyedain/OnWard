import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { NAV_LINKS } from '../content.js';
import Mark from '../../../components/brand/Mark.jsx';
import AccountMenu from './AccountMenu.jsx';

/**
 * Two small floating pills, fixed so they travel with the scroll: the sections and Monitoring in the middle,
 * and one menu on the right for the student's coins, tasks and profile.
 */
export default function LandingNav({ inert }) {
  const [raised, setRaised] = useState(false);
  const [activeId, setActiveId] = useState(null);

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
            <Link to="/observability" className="nav__monitoring">
              Monitoring
            </Link>
          </nav>
        </div>
      </header>
      {/* The student's own pages sit apart, in the top right corner, behind one menu. */}
      <div className={`nav nav--side ${raised ? 'is-raised' : ''}`} inert={inert}>
        <AccountMenu />
      </div>
    </>
  );
}

/** The OnWard mark, styled for the landing page. */
export function LandingMark() {
  return <Mark className="wordmark__mark" ringClassName="mark__ring" arrowClassName="mark__arrow" />;
}
