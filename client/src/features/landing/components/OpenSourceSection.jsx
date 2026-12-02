import { ArrowRight, Check, FileCode2, GitBranch, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { discoveryApi } from '../../../api/discoveryApi.js';
import { DIFFICULTIES, OPEN_SOURCE_LINES, PIPELINE_STEPS, SECTION_NOTES } from '../content.js';
import { followPointer, useCountUp } from '../hooks/useCountUp.js';
import { useInView } from '../hooks/useInView.js';
import SectionHead from './SectionHead.jsx';

/** How a GitHub project becomes a ticket, then the tickets ready at each level. */
export default function OpenSourceSection({ onStart }) {
  const [ready, setReady] = useState(null);
  const [levelsRef, inView] = useInView();

  // The count is a nice-to-have; the cards work without it.
  useEffect(() => {
    discoveryApi
      .ready()
      .then((data) => setReady(data.ready))
      .catch(() => {});
  }, []);

  return (
    <section id="open-source" className="section">
      <div className="container">
        <SectionHead title="Solve real open source." note={SECTION_NOTES.openSource} />

        <ol className="pline" data-reveal aria-label="How a project becomes a ticket">
          {PIPELINE_STEPS.map((step, index) => (
            <li key={step.id} className="pline__step" style={{ '--i': index }}>
              <span className="pline__art" aria-hidden="true">
                <StepArt id={step.id} />
              </span>
              <span className="pline__title">
                <span className="pline__num num">{index + 1}</span>
                {step.title}
              </span>
              <span className="pline__line">{step.line}</span>
            </li>
          ))}
        </ol>

        <ul ref={levelsRef} className="levels" data-reveal>
          {DIFFICULTIES.map(({ id, label }, index) => (
            <li key={id}>
              <button type="button" className="level spot" onPointerMove={followPointer} onClick={() => onStart(id)}>
                <span className="level__meter" aria-hidden="true">
                  {DIFFICULTIES.map((entry, bar) => (
                    <span key={entry.id} data-on={bar <= index || undefined} />
                  ))}
                </span>
                <span className="level__title">{label}</span>
                <span className="level__line">{OPEN_SOURCE_LINES[id]}</span>
                <span className="level__count">
                  {ready && <ReadyCount value={countAt(ready, id)} active={inView} />}
                  <ArrowRight aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        {/* The search itself lives on the open source page; this is only the way there. */}
        <div className="os-search">
          <Link to="/open-source" className="key key--small">
            <Search aria-hidden="true" />
            Search GitHub repos manually
          </Link>
        </div>
      </div>
    </section>
  );
}

function ReadyCount({ value, active }) {
  const shown = useCountUp(value, active);
  return (
    <span className="level__ready">
      <strong>{shown}</strong> ready
    </span>
  );
}

/** One small picture per step. */
function StepArt({ id }) {
  switch (id) {
    case 'search':
      return (
        <span className="art art--search">
          <span className="art__bar">
            <Search /> <span className="mini__code" style={{ '--w': '60%' }} />
          </span>
          {[70, 52, 64].map((width, index) => (
            <span key={width} className="art__row" data-picked={index === 1 || undefined}>
              <GitBranch /> <span className="mini__code" style={{ '--w': `${width}%` }} />
            </span>
          ))}
        </span>
      );
    case 'screen':
      return (
        <span className="art art--list">
          {['Licence', 'Tests', 'History'].map((label, index) => (
            <span key={label} className="art__check" style={{ '--j': index }}>
              <span className="art__tick">
                <Check />
              </span>
              {label}
            </span>
          ))}
        </span>
      );
    case 'prove':
      return (
        <span className="art art--list">
          <span className="art__run art__run--bad">
            <X /> Before the fix
          </span>
          <span className="art__run art__run--ok">
            <Check /> After the fix
          </span>
        </span>
      );
    default:
      return (
        <span className="art art--ticket">
          <span className="art__head">
            <FileCode2 /> Ticket <span className="chip chip--green">Ready</span>
          </span>
          <span className="mini__code" style={{ '--w': '84%' }} />
          <span className="mini__code" style={{ '--w': '56%' }} />
        </span>
      );
  }
}

const countAt = (ready, level) =>
  Object.values(ready)
    .flatMap((languages) => Object.values(languages))
    .reduce((total, levels) => total + (levels[level] ?? 0), 0);
