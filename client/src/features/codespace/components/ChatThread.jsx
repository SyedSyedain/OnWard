import { Loader2, Square, Volume2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useSpeech } from '../voice.js';
import Avatar from './Avatar.jsx';
import ChatMark from './ChatMark.jsx';

/**
 * A conversation: the colleague's messages on the left with their avatar, the student's on the right.
 * Consecutive messages from the same side are grouped under one name and avatar. Replies written from
 * prepared guidance (no live AI) carry a small "offline" tag.
 *
 * With `sessionId` each reply can be read aloud, when the server has voices.
 *
 * `who` is { id, name } for the colleague, matching Avatar's ids.
 */
export default function ChatThread({ messages, who, typing, empty, sessionId }) {
  const listRef = useRef(null);

  const speech = useSpeech(sessionId, who.id, messages);

  // Scroll the conversation itself, never the page around it.
  useEffect(() => {
    const list = listRef.current;
    list?.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
  }, [messages.length, typing]);

  const quiet = messages.length > 0 || typing;

  return (
    <div className="chat__room">
      <ChatMark quiet={quiet} />
      <ol
        ref={listRef}
        className="relative flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4 py-5 font-ui text-sm"
        aria-live="polite"
      >
        {messages.length === 0 && !typing && (
          <li className="mx-auto mt-auto max-w-[36ch] rounded-full bg-paper-2 px-6 py-2.5 text-center leading-snug text-ink-2 shadow-[0_0_0_1px_var(--color-line)]">
            {empty}
          </li>
        )}

        {messages.map((message, index) => {
          const mine = message.author === 'student';
          const startsGroup = index === 0 || (messages[index - 1].author === 'student') !== mine;
          return (
            <li
              key={`${message.sentAt}-${index}`}
              className={`flex gap-2.5 animate-[rise-in_260ms_ease-out] ${mine ? 'flex-row-reverse' : ''} ${startsGroup && index > 0 ? 'mt-3' : ''}`}
            >
              {!mine && (
                <span className="hidden w-8 shrink-0 @min-[20rem]:block">{startsGroup && <Avatar id={who.id} name={who.name} size="sm" />}</span>
              )}
              <div className={`flex min-w-0 max-w-[85%] flex-col ${mine ? 'items-end' : 'items-start'}`}>
                {startsGroup && (
                  <span className="mb-1 flex items-center gap-1.5 px-1 text-[11px] text-muted">
                    <span className="font-medium text-ink-2">{mine ? 'You' : who.name}</span>
                    <time dateTime={message.sentAt === 'pending' ? undefined : message.sentAt}>
                      {formatTime(message.sentAt)}
                    </time>
                    {!mine && message.generatedBy === 'template' && (
                      <span
                        className="rounded bg-paper-3 px-1 text-[10px] text-muted"
                        title="Live AI is busy or not configured, so this reply comes from prepared guidance for your ticket."
                      >
                        offline
                      </span>
                    )}
                    {!mine && message.hintLevel > 0 && (
                      <span className="rounded bg-warn-soft px-1 text-[10px] text-warn">hint {message.hintLevel}</span>
                    )}
                  </span>
                )}
                <p
                  className={`whitespace-pre-line break-words rounded-[22px] px-4 py-2.5 leading-relaxed ${
                    mine
                      ? 'rounded-tr-lg bg-ink text-paper-2'
                      : 'rounded-tl-lg bg-paper-2 text-ink-2 shadow-[0_0_0_1px_var(--color-line),0_10px_20px_-16px_var(--color-ink)]'
                  }`}
                >
                  {withCode(message.text)}
                </p>
                {!mine && speech.available && (
                  <button
                    type="button"
                    onClick={() => speech.toggle(index)}
                    className="mt-1 flex h-6 items-center gap-1 rounded-full px-2 text-[11px] text-muted hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                    aria-label={`${speech.active === index ? 'Stop' : 'Listen to'} ${who.name}`}
                  >
                    {speech.active !== index ? (
                      <Volume2 className="size-3.5" aria-hidden />
                    ) : speech.loading ? (
                      <Loader2 className="size-3.5 animate-spin" aria-hidden />
                    ) : (
                      <Square className="size-3 fill-current" aria-hidden />
                    )}
                    {speech.active === index ? 'Stop' : 'Listen'}
                  </button>
                )}
                {!mine && speech.failed === index && (
                  <span className="px-1.5 text-[11px] text-bad">{speech.error}</span>
                )}
              </div>
            </li>
          );
        })}

        {typing && (
          <li className="mt-3 flex items-center gap-2 text-xs text-muted" aria-label={`${who.name} is typing`}>
            <Avatar id={who.id} name={who.name} size="sm" />
            <span className="flex gap-1 rounded-[22px] rounded-tl-lg bg-paper-2 px-4 py-3.5 shadow-[0_0_0_1px_var(--color-line)]">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="size-1.5 animate-bounce rounded-full bg-faint"
                  style={{ animationDelay: `${dot * 140}ms`, animationDuration: '900ms' }}
                />
              ))}
            </span>
          </li>
        )}
      </ol>
    </div>
  );
}

/** `name` in a reply reads as code. Still plain text: nothing is ever rendered as HTML. */
function withCode(text) {
  return text.split(/`([^`\n]+)`/).map((part, index) =>
    index % 2 ? (
      <code key={index} className="rounded-md bg-accent-soft px-1 py-px font-mono text-[0.9em] text-ink">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

function formatTime(iso) {
  const date = new Date(iso);
  // A message still on its way has no server time yet.
  if (Number.isNaN(date.getTime())) return 'Sending…';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
