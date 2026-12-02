import { ArrowRight, GitBranch } from 'lucide-react';
import { useBenchDemo } from '../hooks/useBenchDemo.js';
import BenchDemo from './BenchDemo.jsx';
import FlowPaths from './FlowPaths.jsx';

const HEADLINE = ['Do the job', 'before you', 'get it.'];

export default function HeroSection({ onStart, onOpenSource, ready = true }) {
  const demo = useBenchDemo({ ready });

  return (
    <section id="top" className="hero" onPointerMove={tilt} onPointerLeave={level}>
      <FlowPaths className="hero__paths" />
      <div className="container hero__grid">
        <div className="hero__copy">
          <h1 className="headline" aria-label={HEADLINE.join(' ')} onPointerMove={stir} onPointerLeave={settle}>
            {HEADLINE.map((line, index) => (
              <span key={line} className="headline__line" style={{ '--i': index }} aria-hidden="true">
                <span>
                  {[...line].map((letter, at) => (
                    <span key={at} className="headline__letter">
                      {letter}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </h1>
          <p className="lead settle" style={{ '--i': 4 }}>
            Fix a real ticket in a real codebase. Tests decide.
          </p>
          <div className="hero__actions settle" style={{ '--i': 5 }}>
            <button type="button" className="key key--primary key--hero" onClick={onStart}>
              <span className="key--hero__label">Start a simulation</span>
              <ArrowRight className="key--hero__arrow" aria-hidden="true" />
            </button>
            <button type="button" className="key key--second key--oss" onClick={onOpenSource}>
              <span className="key--oss__icon" aria-hidden="true">
                <GitBranch />
              </span>
              Solve open source
              <span className="key--oss__commits" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>

        <div className="hero__stage">
          <BenchDemo demo={demo} />
        </div>
      </div>
    </section>
  );
}

const REACH = 150;

/** The letters near the pointer rise and warm to orange; the further away, the less. */
function stir(event) {
  for (const letter of event.currentTarget.querySelectorAll('.headline__letter')) {
    const box = letter.getBoundingClientRect();
    const distance = Math.hypot(event.clientX - (box.left + box.width / 2), event.clientY - (box.top + box.height / 2));
    letter.style.setProperty('--near', Math.max(0, 1 - distance / REACH).toFixed(3));
  }
}

function settle(event) {
  for (const letter of event.currentTarget.querySelectorAll('.headline__letter')) letter.style.setProperty('--near', '0');
}

/** The demo leans a little towards the pointer, as if it were a card on a desk. */
function tilt(event) {
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  event.currentTarget.style.setProperty('--tilt-x', `${(-y * 7).toFixed(2)}deg`);
  event.currentTarget.style.setProperty('--tilt-y', `${(x * 9).toFixed(2)}deg`);
}

function level(event) {
  event.currentTarget.style.setProperty('--tilt-x', '0deg');
  event.currentTarget.style.setProperty('--tilt-y', '0deg');
}
