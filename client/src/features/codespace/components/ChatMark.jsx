import Mark from '../../../components/brand/Mark.jsx';

/** The OnWard mark behind a conversation. It steps back once there is something to read. */
export default function ChatMark({ quiet = false }) {
  return (
    <span className="chat__mark" data-quiet={quiet} aria-hidden>
      <Mark className="size-full" ringClassName="fill-ink" arrowClassName="fill-accent" />
    </span>
  );
}
