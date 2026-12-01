import { useState } from 'react';
import { sessionsApi } from '../../../api/sessionsApi.js';
import ChatHeader from './ChatHeader.jsx';
import ChatThread from './ChatThread.jsx';
import Composer from './Composer.jsx';
import { unasked } from '../teammates.js';

/**
 * The conversation with the Engineering Manager, continued from the briefing.
 * The manager clarifies requirements and priority; the teammates help with code.
 */
export default function ManagerChat({
  session,
  onSessionChange,
  empty = 'Your briefing conversation continues here. Ask about requirements, users or priority.',
}) {
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState(null);

  async function send(message) {
    setTyping(true);
    setError(null);
    // Show the question straight away; the server's copy replaces it when the reply arrives.
    const pending = { author: 'student', text: message, sentAt: 'pending' };
    onSessionChange((current) => ({ ...current, managerMessages: [...current.managerMessages, pending] }));
    try {
      const { messages } = await sessionsApi.askManager(session.id, message);
      onSessionChange((current) => ({ ...current, managerMessages: messages }));
      return true;
    } catch (sendError) {
      onSessionChange((current) => ({
        ...current,
        managerMessages: current.managerMessages.filter((entry) => entry !== pending),
      }));
      setError(sendError.message);
      return false;
    } finally {
      setTyping(false);
    }
  }

  return (
    <div className="chat">
      <ChatHeader id="manager" name="Engineering Manager" line="Wrote your ticket · requirements and priority" />
      <ChatThread
        messages={session.managerMessages}
        who={{ id: 'manager', name: 'Manager' }}
        typing={typing}
        empty={empty}
        sessionId={session.id}
      />
      {error && <p className="shrink-0 bg-paper px-4 pb-2 font-ui text-xs text-bad">{error}</p>}
      <Composer
        placeholder="Ask your manager…"
        suggestions={unasked(session.suggestions?.manager, session.managerMessages)}
        disabled={typing}
        sessionId={session.id}
        who="manager"
        onSend={send}
      />
    </div>
  );
}
