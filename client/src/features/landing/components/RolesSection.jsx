import { ArrowRight, ChartColumn, Check, PanelsTopLeft, Rocket, Server } from 'lucide-react';
import { useState } from 'react';
import { ROLES, SECTION_NOTES } from '../content.js';
import { followPointer } from '../hooks/useCountUp.js';
import SectionHead from './SectionHead.jsx';

const ROLE_ICONS = {
  'backend-developer': Server,
  'frontend-developer': PanelsTopLeft,
  'data-analyst': ChartColumn,
  'devops-engineer': Rocket,
};

const BAR_HEIGHTS = [38, 62, 48, 80, 56, 92];
const PIPELINE = ['Build', 'Test', 'Deploy'];

/** The roles on the left; on the right, a moving picture of the work the chosen role involves. */
export default function RolesSection({ onStart }) {
  const [activeId, setActiveId] = useState(ROLES[0].id);
  const role = ROLES.find((entry) => entry.id === activeId);

  return (
    <section id="roles" className="section">
      <div className="container">
        <SectionHead title="Pick a role to practise." note={SECTION_NOTES.roles} />

        <div className="rshow" data-reveal>
          <ul className="rshow__tabs">
            {ROLES.map((entry) => {
              const Icon = ROLE_ICONS[entry.id];
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    className="rtab"
                    aria-pressed={entry.id === activeId}
                    onMouseEnter={() => setActiveId(entry.id)}
                    onFocus={() => setActiveId(entry.id)}
                    onClick={() => setActiveId(entry.id)}
                  >
                    <span className="rtab__icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <span className="rtab__text">
                      <span className="rtab__title">{entry.title}</span>
                      <span className="rtab__line">{entry.line}</span>
                    </span>
                    <span className={`chip ${entry.open ? 'chip--green' : ''}`}>{entry.open ? 'Open' : 'Soon'}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="rshow__stage spot" onPointerMove={followPointer}>
            {/* The key restarts the scene's animation whenever the role changes. */}
            <div key={role.id} className="rshow__scene" aria-hidden="true">
              <RoleScene id={role.id} />
            </div>
            <div className="rshow__foot">
              {role.open ? (
                <>
                  <ul className="rshow__projects" aria-label={`${role.title} codebases`}>
                    {role.projects.map((project) => (
                      <li key={project} className="chip">
                        {project}
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="key key--primary" onClick={() => onStart('easy', role.id)}>
                    Start as {role.title.toLowerCase()}
                    <ArrowRight aria-hidden="true" />
                  </button>
                </>
              ) : (
                <p className="rshow__soon">{role.title} tickets are coming soon.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A small window with a bug in it that turns into the fix, again and again. */
function RoleScene({ id }) {
  switch (id) {
    case 'frontend-developer':
      return (
        <div className="win">
          <WinBar label="shop.local/cart" />
          <div className="win__body win__body--ui">
            <span className="ui__image" />
            <span className="ui__text">
              <span className="mini__code" style={{ '--w': '78%' }} />
              <span className="mini__code" style={{ '--w': '52%' }} />
              <span className="flip win__value">
                <span className="is-bug">NaN items</span>
                <span className="is-fix">2 items</span>
              </span>
            </span>
            <span className="ui__button">Add to cart</span>
          </div>
          <Verdict />
        </div>
      );
    case 'backend-developer':
      return (
        <div className="win">
          <WinBar label="api" />
          <div className="win__body win__body--api num">
            <span className="api__row">
              <span className="api__method">POST</span>
              /cart/items
            </span>
            <span className="api__json">{'{ "quantity": 2 }'}</span>
            <span className="api__row api__row--reply flip">
              <span className="is-bug">500 Server error</span>
              <span className="is-fix">201 Created</span>
            </span>
          </div>
          <Verdict />
        </div>
      );
    case 'data-analyst':
      return (
        <div className="scene scene--bars scene--big">
          {BAR_HEIGHTS.map((height, index) => (
            <span key={index} style={{ '--h': `${height}%`, '--j': index }} data-peak={index === 5 || undefined} />
          ))}
        </div>
      );
    default:
      return (
        <div className="scene scene--pipe scene--big">
          {PIPELINE.map((label, index) => (
            <span key={label} className="pipe__stage" data-done style={{ '--j': index }}>
              <span className="pipe__dot">
                <Check />
              </span>
              {label}
            </span>
          ))}
        </div>
      );
  }
}

function WinBar({ label }) {
  return (
    <div className="win__bar">
      <span className="win__dots" />
      <span className="win__label num">{label}</span>
    </div>
  );
}

/** The test result under the window: failing while the bug shows, passing once it is fixed. */
function Verdict() {
  return (
    <div className="win__verdict flip">
      <span className="is-bug">Tests failing</span>
      <span className="is-fix">
        <Check /> Tests passing
      </span>
    </div>
  );
}
