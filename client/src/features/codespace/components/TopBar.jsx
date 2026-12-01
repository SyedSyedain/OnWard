import { Check, CircleAlert, FlaskConical, Loader2, PanelLeft, Send, Users } from 'lucide-react';
import { VsCodeMark } from '../../../components/brand/BrandMarks.jsx';
import HomeLink from '../../../components/layout/HomeLink.jsx';
import { ROLES } from '../../../lib/constants.js';

const STATUS_TONES = {
  ok: 'bg-ok-soft text-ok',
  bad: 'bg-bad-soft text-bad',
  neutral: 'bg-paper-3 text-ink-2',
  busy: 'bg-accent-soft text-ink',
};

/** The Codespace header: where you are, how the task stands, and the actions that move it on. */
export default function TopBar({
  session,
  taskStatus,
  saveStatus,
  testing,
  narrow,
  teamOpen,
  onToggleFiles,
  onOpenTask,
  onToggleTeam,
  onOpenLocal,
  onRunTests,
  onSubmit,
}) {
  return (
    <header className="flex h-(--bar-height) min-w-0 shrink-0 items-center gap-2 overflow-hidden bg-ink px-2 font-ui text-paper-2 sm:gap-3 sm:px-5">
      {narrow && (
        <IconButton label="Files and task" onClick={onToggleFiles}>
          <PanelLeft className="size-4" aria-hidden />
        </IconButton>
      )}

      <HomeLink />

      <span className="hidden h-10 w-px bg-ink-3 md:block" aria-hidden />
      <p className="hidden min-w-0 flex-col leading-tight md:flex">
        <span className="truncate text-lg font-semibold">{session.simulationName}</span>
        <span className="truncate text-sm text-paper-3/70">{ROLES.find((role) => role.id === session.roleId)?.title ?? session.roleId}</span>
      </p>

      <button
        type="button"
        onClick={onOpenTask}
        title="Open the task"
        className="bar-button bar-button--line ml-1 pl-5 pr-2.5 max-md:min-w-0 max-md:shrink"
      >
        <span className="font-mono text-[15px]">{session.ticket.issueId}</span>
        <span
          className={`hidden rounded-full px-3.5 text-sm font-semibold leading-8 sm:inline ${STATUS_TONES[taskStatus.tone]}`}
        >
          {taskStatus.label}
        </span>
      </button>

      <span className="flex-1" />

      <p className="hidden shrink-0 items-center gap-2 text-sm text-paper-3/70 lg:flex" role="status" title={saveStatus.detail}>
        {saveStatus.tone === 'busy' && <Loader2 className="size-5 animate-spin" aria-hidden />}
        {saveStatus.tone === 'ok' && <Check className="size-5" aria-hidden />}
        {saveStatus.tone === 'bad' && <CircleAlert className="size-5 text-[oklch(72%_0.16_30)]" aria-hidden />}
        {/* Good news can be just the tick when space is short; a problem always says what it is. */}
        <span className={saveStatus.tone === 'bad' ? '' : 'sr-only 2xl:not-sr-only'}>{saveStatus.label}</span>
      </p>

      <button
        type="button"
        onClick={onRunTests}
        disabled={testing}
        className="bar-button bar-button--line max-md:hidden"
      >
        {testing ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : (
          <FlaskConical aria-hidden />
        )}
        Run tests
      </button>

      <button
        type="button"
        onClick={onOpenLocal}
        title="Continue in VS Code, or import your work"
        aria-label="VS Code: download or import"
        className="bar-button bar-button--line"
      >
        <VsCodeMark />
        <span className="hidden sm:inline">VS Code</span>
      </button>

      <IconButton label={teamOpen ? 'Hide the team' : 'Show the team'} pressed={teamOpen} onClick={onToggleTeam}>
        <Users className="size-[22px]" aria-hidden />
      </IconButton>

      <button
        type="button"
        onClick={onSubmit}
        className="bar-button bar-button--primary"
      >
        <Send aria-hidden />
        Get review
      </button>
    </header>
  );
}

function IconButton({ label, pressed, children, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      className={`grid size-(--bar-button) shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-200 hover:-translate-y-px active:scale-95 focus-visible:outline-2 focus-visible:outline-accent ${
        pressed ? 'bg-paper-2 text-ink' : 'bg-ink-2 text-paper-3 hover:bg-ink-3 hover:text-paper-2'
      }`}
      {...props}
    >
      {children}
    </button>
  );
}
