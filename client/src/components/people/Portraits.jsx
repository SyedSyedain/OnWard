import './portraits.css';

/** The colleagues, drawn rather than photographed: each wears and holds what their job is about. */

function Face({ children, smile = 'M52 63q8 7 16 0' }) {
  return (
    <>
      <g className="pt-eyes" fill="var(--pt-line)">
        <circle cx="51" cy="51" r="2.6" />
        <circle cx="69" cy="51" r="2.6" />
      </g>
      <path d="M60 52v6.5h-3" className="pt-line" style={{ stroke: 'var(--pt-skin-shade)' }} />
      <path d={smile} className="pt-line" />
      {children}
    </>
  );
}

/** Blazer, shirt and tie. */
function Manager() {
  return (
    <>
      <path d="M10 124c2-26 18-35 36-38h28c18 3 34 12 36 38z" fill="var(--color-ink)" />
      <path d="M46 85l14 26 14-26z" fill="var(--color-paper-2)" />
      <path d="M56 93h8l-2 6 4 17-6 8-6-8 4-17z" fill="var(--color-accent)" />
      <path d="M46 86l-8 4 8 16 6-5 8 14zM74 86l8 4-8 16-6-5-8 14z" fill="var(--color-ink-2)" />
      <path d="M51 70h18v16l-9 8-9-8z" fill="var(--pt-skin-shade)" />
      <g className="pt-head">
        <circle cx="37" cy="53" r="5.5" fill="var(--pt-skin)" />
        <circle cx="83" cy="53" r="5.5" fill="var(--pt-skin)" />
        <path d="M38 44c0-18 44-18 44 0v14c0 14-11 23-22 23s-22-9-22-23z" fill="var(--pt-skin)" />
        <path d="M36 49c-4-22 10-32 26-31 17 0 25 13 22 31l-4-11c-9 1-22-1-29-7-3 6-9 9-12 10z" fill="var(--pt-hair)" />
        <Face>
          <path d="M46 44q5-3 9-1M65 43q5-2 9 1" className="pt-line" />
        </Face>
      </g>
    </>
  );
}

/** Hoodie, curls and headphones. */
function Teammate() {
  return (
    <>
      <path d="M10 124c2-26 18-34 34-37h32c16 3 32 11 34 37z" fill="var(--color-accent)" />
      <path d="M40 87c4 13 36 13 40 0 4 2 5 6 4 9-8 15-40 15-48 0-1-3 0-7 4-9z" fill="var(--pt-hood)" />
      <path d="M51 104v13M69 104v13" className="pt-line" style={{ stroke: 'var(--color-paper-2)' }} />
      <path d="M51 70h18v17c-3 7-15 7-18 0z" fill="var(--pt-skin-shade)" />
      <g className="pt-head">
        <path d="M38 44c0-18 44-18 44 0v14c0 14-11 23-22 23s-22-9-22-23z" fill="var(--pt-skin)" />
        <g fill="var(--pt-hair)">
          <circle cx="41" cy="37" r="9" />
          <circle cx="49" cy="27" r="10" />
          <circle cx="62" cy="24" r="11" />
          <circle cx="74" cy="30" r="10" />
          <circle cx="80" cy="39" r="8" />
          <circle cx="59" cy="33" r="8" />
        </g>
        <path d="M35 52C32 6 88 6 85 52" fill="none" stroke="var(--color-ink)" strokeWidth="5" strokeLinecap="round" />
        <rect x="29" y="45" width="11" height="20" rx="5.5" fill="var(--color-ink)" />
        <rect x="80" y="45" width="11" height="20" rx="5.5" fill="var(--color-ink)" />
        <Face smile="M50 62q10 11 20 0z" />
      </g>
    </>
  );
}

/** Bob, round glasses and a roll neck. */
function Reviewer() {
  return (
    <>
      <path d="M32 46c0-40 56-40 56 0l4 36c-8 8-56 8-64 0z" fill="var(--pt-hair)" />
      <path d="M12 124c2-24 18-32 34-35h28c16 3 32 11 34 35z" fill="var(--pt-green)" />
      <path d="M51 68h18v18H51z" fill="var(--pt-skin-shade)" />
      <rect x="46" y="80" width="28" height="15" rx="6" fill="var(--pt-green)" />
      <path d="M49 92q11 5 22 0" className="pt-line" style={{ opacity: 0.35 }} />
      <g className="pt-head">
        <path d="M39 44c0-18 42-18 42 0v14c0 14-10 23-21 23s-21-9-21-23z" fill="var(--pt-skin)" />
        <path d="M35 56c-3-24 8-36 25-36s28 12 25 36c-5-5-6-12-6-18-12 2-26-1-32-6-2 8-7 15-12 24z" fill="var(--pt-hair)" />
        <Face smile="M54 66q6 4 12 0" />
        <g fill="var(--pt-lens)" stroke="var(--color-ink)" strokeWidth="2.6">
          <circle cx="50" cy="51" r="8.5" />
          <circle cx="70" cy="51" r="8.5" />
          <path d="M58.5 50q1.5-1.5 3 0" fill="none" />
        </g>
      </g>
    </>
  );
}

/** The tester: hair tied up and a zipped jacket. */
function Tester() {
  return (
    <>
      <circle cx="60" cy="15" r="11" fill="var(--pt-hair)" />
      <path d="M10 124c2-26 18-34 34-37h32c16 3 32 11 34 37z" fill="var(--pt-wear)" />
      <path d="M44 87l16 14 16-14 4 8-20 18-20-18z" fill="var(--pt-wear-shade)" />
      <path d="M60 106v18" className="pt-line" style={{ stroke: 'var(--color-paper-2)' }} />
      <path d="M51 70h18v17l-9 9-9-9z" fill="var(--pt-skin-shade)" />
      <g className="pt-head">
        <path d="M38 44c0-18 44-18 44 0v14c0 14-11 23-22 23s-22-9-22-23z" fill="var(--pt-skin)" />
        <path d="M36 52c-4-24 8-34 24-34s28 10 24 34c-2-10-8-17-24-18-16 1-22 8-24 18z" fill="var(--pt-hair)" />
        <Face smile="M51 63q9 8 18 0">
          <circle cx="37" cy="60" r="2.6" fill="var(--color-accent)" />
          <circle cx="83" cy="60" r="2.6" fill="var(--color-accent)" />
        </Face>
      </g>
    </>
  );
}

/** The mentor: grey beard and a cardigan. */
function Mentor() {
  return (
    <>
      <path d="M10 124c2-26 18-34 34-37h32c16 3 32 11 34 37z" fill="var(--pt-wear)" />
      <path d="M45 86l15 30 15-30z" fill="var(--color-paper-2)" />
      <path d="M45 86l-7 5 19 33h6l19-33-7-5-15 28z" fill="var(--pt-wear-shade)" />
      <path d="M51 70h18v18l-9 8-9-8z" fill="var(--pt-skin-shade)" />
      <g className="pt-head">
        <circle cx="37" cy="53" r="5.5" fill="var(--pt-skin)" />
        <circle cx="83" cy="53" r="5.5" fill="var(--pt-skin)" />
        <path d="M38 44c0-18 44-18 44 0v14c0 14-11 23-22 23s-22-9-22-23z" fill="var(--pt-skin)" />
        <path d="M37 55c1 7 4 5 8 4 8-5 22-5 30 0 4 1 7 3 8-4 2 20-8 32-23 32s-25-12-23-32z" fill="var(--pt-hair)" />
        <path d="M37 47c-3-18 8-28 23-28s26 10 23 28c-3-9-7-13-12-15-8 2-18 2-24-1-5 3-8 8-10 16z" fill="var(--pt-hair)" />
        <Face smile="M54 67q6 5 12 0">
          <path d="M46 44q5-3 9-1M65 43q5-2 9 1" className="pt-line" />
        </Face>
      </g>
    </>
  );
}

const PEOPLE = {
  manager: Manager,
  teammate: Teammate,
  reviewer: Reviewer,
  alex: Teammate,
  sarah: Tester,
  daniel: Mentor,
};

export default function Portrait({ who }) {
  const Person = PEOPLE[who] ?? Teammate;
  return (
    <svg className="pt" data-who={who} viewBox="0 0 120 120" aria-hidden="true">
      <Person />
    </svg>
  );
}

/** What each colleague brings: the ticket, the hint, the checked change. */
export function Prop({ who }) {
  return (
    <svg className="pt-prop" data-who={who} viewBox="0 0 120 92" aria-hidden="true">
      {who === 'manager' && (
        <>
          <rect x="8" y="10" width="104" height="72" rx="10" fill="var(--color-paper-2)" />
          <rect x="20" y="22" width="30" height="12" rx="6" fill="var(--color-ink)" />
          <circle cx="97" cy="28" r="6" fill="var(--color-accent)" />
          <rect x="20" y="46" width="76" height="6" rx="3" fill="var(--color-line, var(--color-rule))" />
          <rect x="20" y="61" width="52" height="6" rx="3" fill="var(--color-line, var(--color-rule))" />
        </>
      )}
      {who === 'teammate' && (
        <>
          <path d="M18 8h84a10 10 0 0 1 10 10v42a10 10 0 0 1-10 10H70L58 86 50 70H18A10 10 0 0 1 8 60V18A10 10 0 0 1 18 8z" fill="var(--color-paper-2)" />
          <path d="M60 17a15 15 0 0 0-8 27.5V49h16v-4.5A15 15 0 0 0 60 17z" fill="var(--color-accent)" />
          <path d="M54 54h12M56 60h8" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
          <path className="pt-rays" d="M34 33h-8M94 33h-8M39 20l-5-4M81 20l5-4" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {who === 'reviewer' && (
        <>
          <rect x="8" y="10" width="104" height="72" rx="10" fill="var(--color-paper-2)" />
          <rect x="18" y="21" width="72" height="12" rx="4" fill="var(--pt-removed)" />
          <rect x="18" y="39" width="84" height="12" rx="4" fill="var(--pt-added)" />
          <rect x="18" y="57" width="56" height="12" rx="4" fill="var(--pt-added)" />
          <circle cx="98" cy="72" r="15" fill="var(--pt-green)" />
          <path d="M91 72l5 5 9-10" fill="none" stroke="var(--color-paper-2)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}
