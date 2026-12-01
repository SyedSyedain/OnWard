import { Check, Flame } from 'lucide-react';
import { DIFFICULTY_LABELS } from '../../lib/constants.js';
import FileIcon from '../codespace/components/FileIcon.jsx';

/** The ticket from the Engineering Manager: the problem, why it matters, when it is done and where to look. */
export default function TicketCard({ ticket }) {
  return (
    <article className="flex min-h-full flex-col gap-6 p-7 font-ui text-[15px] leading-relaxed text-ink-2 xl:p-9">
      <header>
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-ink px-3 py-1 font-mono text-paper-2">{ticket.issueId}</span>
          <span className="rounded-full bg-paper-3 px-3 py-1 text-ink-2">{ticket.area}</span>
          <span className="rounded-full bg-accent-soft px-3 py-1 text-ink">{DIFFICULTY_LABELS[ticket.difficulty]}</span>
        </div>
        <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink xl:text-4xl">
          {ticket.title}
        </h1>
        <p className="mt-3 max-w-[64ch] text-base">{ticket.summary}</p>
      </header>

      <p className="flex items-center gap-4 rounded-[28px] bg-accent-soft/70 p-3 pr-6 text-[14.5px] text-ink-2">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-ink">
          <Flame className="size-5 animate-[flicker_2.6s_ease-in-out_infinite] motion-reduce:animate-none" aria-label="Why it matters" />
        </span>
        {ticket.businessImpact}
      </p>

      <section>
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">Done when</h2>
        <ul className="grid gap-2">
          {ticket.acceptanceCriteria.map((criterion) => (
            <li key={criterion} className="goal">
              <span className="goal__tick">
                <Check className="size-4" aria-hidden />
              </span>
              {criterion}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5">
        <h2 className="font-display text-base font-semibold text-ink">Start in</h2>
        <ul className="flex flex-wrap gap-2">
          {ticket.relevantFiles.map((file) => (
            <li
              key={file}
              className="flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 font-mono text-xs text-ink"
            >
              <FileIcon path={file} className="size-3.5 text-muted" />
              {file}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
