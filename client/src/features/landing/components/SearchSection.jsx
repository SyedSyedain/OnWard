import { ArrowRight, GitBranch, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

/** A band of its own under the hero: the way to search GitHub by hand for a particular project. */
export default function SearchSection() {
  return (
    <section id="search" className="section find" aria-labelledby="find-title">
      <div className="container">
        <div className="find__band" data-reveal>
          <span className="find__icon" aria-hidden="true">
            <GitBranch />
          </span>
          <div className="find__copy">
            <p className="find__kicker">Open source</p>
            <h2 id="find-title" className="find__title">
              Want a particular project?
            </h2>
            <p className="find__line">
              Search GitHub for your role and language. OnWard checks each project and turns its proven past fixes into tickets.
            </p>
          </div>
          <Link to="/open-source" className="key key--primary find__key">
            <Search aria-hidden="true" />
            Search GitHub repos manually
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
