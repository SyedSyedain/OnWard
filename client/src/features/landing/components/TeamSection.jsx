import { Check, EyeOff, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import Portrait, { Prop } from '../../../components/people/Portraits.jsx';
import { HINT_LIMIT, SECTION_NOTES, TEAM } from '../content.js';
import { prefersReducedMotion, useInView } from '../hooks/useInView.js';
import SectionHead from './SectionHead.jsx';

const TYPING_MS = 900;
const READ_MS = 700;

/**
 * The AI team as three doors in the order you meet them. The open one shows
 * what that colleague does beside a chat to try; the others wait at its side.
 */
export default function TeamSection() {
  const [activeId, setActiveId] = useState(TEAM[0].id);
  const doorRefs = useRef({});

  function handleKeyDown(event, index) {
    const offset = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!offset) return;
    event.preventDefault();
    const next = TEAM[(index + offset + TEAM.length) % TEAM.length];
    setActiveId(next.id);
    doorRefs.current[next.id]?.focus();
  }

  return (
    <section id="team" className="section">
      <div className="container">
        <SectionHead title={'A manager, a teammate,\na reviewer.'} note={SECTION_NOTES.team} />

        <div className="doors" data-reveal>
          {TEAM.map((member, index) => {
            const open = member.id === activeId;
            return (
              <article key={member.id} className="door" data-open={open}>
                <div className="door__side">
                  <button
                    ref={(element) => (doorRefs.current[member.id] = element)}
                    type="button"
                    id={`door-${member.id}`}
                    aria-expanded={open}
                    aria-controls={`room-${member.id}`}
                    className="door__button"
                    onClick={() => setActiveId(member.id)}
                    onKeyDown={(event) => handleKeyDown(event, index)}
                  >
                    <span className="door__face" data-who={member.id} aria-hidden="true">
                      <Prop who={member.id} />
                      <Portrait who={member.id} />
                    </span>
                    <span className="door__text">
                      <span className="door__when">{member.when}</span>
                      <span className="door__name">{member.name}</span>
                    </span>
                  </button>
                  {open && <Duties member={member} />}
                </div>
                <div id={`room-${member.id}`} role="region" aria-labelledby={`door-${member.id}`} className="door__room" hidden={!open}>
                  {open && <Chat member={member} />}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Duties({ member }) {
  return (
    <div className="duties">
      <ul className="duties__list">
        {member.does.map((item, index) => (
          <li key={item} style={{ '--k': index }}>
            <Check aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
      <p className="duties__blind">
        <EyeOff aria-hidden="true" />
        Can’t see {member.cantSee}.
      </p>
    </div>
  );
}

function Chat({ member }) {
  const [viewRef, inView] = useInView();
  const chat = useChat(member, inView);

  return (
    <div className="talk" ref={viewRef}>
      <header className="talk__head">
        <span className="talk__online" aria-hidden="true" />
        <span className="talk__role">{member.role}</span>
        {member.id === 'teammate' && <HintMeter used={chat.hints} />}
      </header>

      <ol className="talk__body" ref={chat.bodyRef} aria-live="polite" data-lenis-prevent>
        {chat.messages.map((message, index) => (
          <li key={index} className="say" data-from={message.from}>
            {message.from === 'them' && <Face who={member.id} />}
            <span className="say__text">{message.text}</span>
          </li>
        ))}
        {chat.typing && (
          <li className="say" data-from="them" aria-label={`${member.name} is typing`}>
            <Face who={member.id} />
            <span className="say__text say__text--typing">
              <i />
              <i />
              <i />
            </span>
          </li>
        )}
      </ol>

      <footer className="talk__foot">
        {chat.remaining.length > 0 ? (
          <div className="talk__prompts" role="group" aria-label={`Questions to ask the ${member.name.toLowerCase()}`}>
            <span className="talk__try">Ask:</span>
            {chat.remaining.map((prompt) => (
              <button key={prompt.q} type="button" className="prompt" disabled={chat.typing} onClick={() => chat.ask(prompt)}>
                {prompt.q}
              </button>
            ))}
          </div>
        ) : (
          <button type="button" className="prompt" disabled={chat.typing} onClick={chat.reset}>
            <RotateCcw aria-hidden="true" />
            Start over
          </button>
        )}
      </footer>
    </div>
  );
}

function Face({ who }) {
  return (
    <span className="say__face" data-who={who} aria-hidden="true">
      <Portrait who={who} />
    </span>
  );
}

/**
 * One colleague's conversation. Once on screen it plays the intro and the first
 * question by itself, so the chat is never empty; the rest are yours to tap.
 */
function useChat(member, started) {
  const [messages, setMessages] = useState([]);
  const [asked, setAsked] = useState([]);
  const [typing, setTyping] = useState(false);
  const timers = useRef([]);
  const bodyRef = useRef(null);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const later = (run, ms) => timers.current.push(setTimeout(run, ms));

  const reply = useCallback((text, then) => {
    const land = () => {
      setTyping(false);
      setMessages((current) => [...current, { from: 'them', text }]);
      then?.();
    };
    if (prefersReducedMotion()) return land();
    setTyping(true);
    later(land, TYPING_MS);
  }, []);

  const ask = useCallback(
    (prompt) => {
      clearTimers();
      setAsked((current) => [...current, prompt.q]);
      setMessages((current) => [...current, { from: 'you', text: prompt.q }]);
      reply(prompt.a);
    },
    [reply],
  );

  const reset = useCallback(() => {
    clearTimers();
    setAsked([]);
    setMessages([]);
    const first = () => ask(member.prompts[0]);
    reply(member.intro, () => (prefersReducedMotion() ? first() : later(first, READ_MS)));
  }, [member, reply, ask]);

  useEffect(() => {
    if (started) reset();
    return clearTimers;
  }, [started, reset]);

  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [messages, typing]);

  const hints = member.prompts.filter((prompt) => prompt.hint && asked.includes(prompt.q)).length;
  const remaining = member.prompts.filter((prompt) => !asked.includes(prompt.q));

  return { messages, typing, hints, remaining, ask, reset, bodyRef };
}

function HintMeter({ used }) {
  return (
    <p className="hints talk__hints">
      Hints
      <span className="hints__bar" aria-hidden="true">
        {Array.from({ length: HINT_LIMIT }, (_, index) => (
          <span key={index} data-used={index < used} />
        ))}
      </span>
      <span className="num">
        {used} / {HINT_LIMIT}
      </span>
    </p>
  );
}
