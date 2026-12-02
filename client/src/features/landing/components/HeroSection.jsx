import { ArrowRight, Check, GitBranch, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEMO_CHECKS, HERO_STEPS } from '../content.js';
import { FINAL_STEP, phaseOf, useBenchDemo } from '../hooks/useBenchDemo.js';
import BenchDemo from './BenchDemo.jsx';
import FlowPaths from './FlowPaths.jsx';

const HEADLINE = ['Do the job', 'before you', 'get it.'];
/** How long each guide step stays live in the demo, so its fill ends as the next step starts. */
const STEP_MS = [1600, 2800, 450 * DEMO_CHECKS.length + 200];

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
          <StepGuide demo={demo} />
          <div className="hero__search settle" style={{ '--i': 6 }}>
            <span className="hero__search-note">Want a particular project?</span>
            <Link to="/open-source" className="key hero__search-key">
              <Search aria-hidden="true" />
              Search GitHub repos manually
              <ArrowRight aria-hidden="true" />
            </Link>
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

/**
 * Three numbered steps that follow the demo on the right. The step being shown
 * is lit; finished steps get a tick. Clicking a step plays the demo from there.
 */
function StepGuide({ demo }) {
  const finished = !demo.armed || demo.step === FINAL_STEP;
  const current = finished ? HERO_STEPS.length : phaseOf(demo.step);

  return (
    <ol className="guide settle" style={{ '--i': 6 }} aria-label="What happens in the example">
      {HERO_STEPS.map((label, index) => {
        const state = index < current ? 'done' : index === current ? 'active' : 'todo';
        return (
          <li key={label} className="guide__item" style={{ '--k': index }}>
            <button
              type="button"
              className="guide__step"
              data-state={state}
              style={{ '--fill': `${STEP_MS[index]}ms` }}
              aria-current={state === 'active' ? 'step' : undefined}
              onClick={() => demo.jumpTo(index)}
            >
              <span className="guide__num num" aria-hidden="true">
                {state === 'done' ? <Check /> : index + 1}
              </span>
              {label}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
