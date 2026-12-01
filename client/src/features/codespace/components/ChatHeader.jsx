import Avatar from './Avatar.jsx';
import VoiceToggle from './VoiceToggle.jsx';

/** The dark top of a chat: who you are talking to, whether live AI is on, and the voice switch. */
export default function ChatHeader({ id, name, line, online = null }) {
  return (
    <header className="chat__head">
      <span className="relative">
        <Avatar id={id} size="lg" />
        {online !== null && <StatusDot online={online} className="border-ink" />}
      </span>
      <div className="min-w-0 flex-1 font-ui">
        <p className="font-display text-[15px] font-semibold leading-tight text-paper-2 @min-[20rem]:truncate @min-[20rem]:text-[17px]">
          {name}
        </p>
        <p className="mt-0.5 hidden truncate text-xs text-paper-3/80 @min-[20rem]:block">{line}</p>
      </div>
      <VoiceToggle />
    </header>
  );
}

export function StatusDot({ online, className = 'border-paper-2' }) {
  return (
    <span
      className={`absolute bottom-0 right-0 size-3 rounded-full border-2 ${className} ${online ? 'bg-ok' : 'bg-warn'}`}
      aria-hidden
    />
  );
}
