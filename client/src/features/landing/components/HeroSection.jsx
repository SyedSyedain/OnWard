import { ArrowRight, Check } from 'lucide-react';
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
          <h1 className="headline">
            {HEADLINE.map((line, index) => (
              <span key={line} className="headline__line" style={{ '--i': index }}>
                <span>{line}</span>
              </span>
            ))}
            <svg className="headline__swoosh" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
              <path d="M4 16 C 60 4, 120 22, 170 11 S 260 6, 296 14" pathLength="1" />
            </svg>
          </h1>
          <p className="lead settle" style={{ '--i': 4 }}>
            Fix a real ticket in a real codebase. Tests decide.
          </p>
          <div className="hero__actions settle" style={{ '--i': 5 }}>
            <button type="button" className="key key--primary key--hero" onClick={onStart}>
              <span className="key--hero__label">Start a simulation</span>
              <ArrowRight className="key--hero__arrow" aria-hidden="true" />
            </button>
            <button type="button" className="key key--second" onClick={onOpenSource}>
              Solve open source
            </button>
          </div>
          <StepGuide demo={demo} />
        </div>

        <div className="hero__stage">
          <BenchDemo demo={demo} />
        </div>
      </div>
    </section>
  );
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
