import { SendHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { speakNextReply } from '../voice.js';
import Microphone from './Microphone.jsx';

/**
 * The message box under a conversation, with suggested questions above it.
 * With `sessionId` and `who`, the question can also be spoken; the reply is then spoken too.
 * Enter sends; Shift+Enter starts a new line. `prefill` replaces the draft when it changes.
 */
export default function Composer({ placeholder, suggestions = [], disabled, onSend, prefill, children, sessionId, who }) {
  const [draft, setDraft] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (prefill?.text) {
      setDraft(prefill.text);
      inputRef.current?.focus();
    }
  }, [prefill]);

  async function send(text) {
    const message = text.trim();
    if (!message || disabled) return;
    // Clear the box as soon as the message is sent; put it back only if sending failed.
    setDraft('');
    const sent = await onSend(message);
    if (sent === false) setDraft((current) => current || text);
  }

  return (
    <div className="shrink-0 bg-paper px-3 pb-4 pt-1 @min-[20rem]:px-4">
      {suggestions.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Suggested questions">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={disabled}
              onClick={() => send(suggestion)}
              className="chat__ask rounded-full border border-accent/60 bg-paper-2 px-3.5 py-1.5 text-left font-ui text-[13px] text-ink disabled:border-line disabled:cursor-not-allowed disabled:text-faint focus-visible:outline-2 focus-visible:outline-accent"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
        className="flex items-end gap-1.5 rounded-[26px] border border-line bg-paper-2 p-1.5 shadow-[0_12px_24px_-20px_var(--color-ink)] transition-colors focus-within:border-accent"
      >
        <textarea
          ref={inputRef}
          value={draft}
          rows={1}
          maxLength={1000}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              send(draft);
            }
          }}
          className="max-h-28 min-h-10 min-w-0 flex-1 resize-none bg-transparent px-3 py-2.5 font-ui text-sm leading-5 text-ink outline-none placeholder:truncate placeholder:text-faint"
        />
        {sessionId && (
          <Microphone
            sessionId={sessionId}
            disabled={disabled}
            onSaid={(text) => {
              speakNextReply(sessionId, who);
              send(text);
            }}
          />
        )}
        <button
          type="submit"
          disabled={disabled || !draft.trim()}
          aria-label="Send message"
          className="chat__send grid size-10 shrink-0 place-items-center rounded-full bg-accent text-ink hover:bg-accent-strong disabled:bg-paper-3 disabled:text-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <SendHorizontal className="size-4" aria-hidden />
        </button>
      </form>
      {children}
    </div>
  );
}
