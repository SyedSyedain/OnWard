import { loadTickets } from '../services/auth/account.service.js';
import * as discovery from '../services/discovery/discovery.service.js';
import { AppError } from '../lib/AppError.js';
import { countReady, loadTicket, sessionOn } from '../services/opensource/tickets.service.js';
import { loadWallet, refund, spend } from '../services/coins.service.js';
import { logger } from '../lib/logger.js';
import { SESSION_STATUS, openSourceSession, paidFor, pickOpenSourceSession, toPublicSession } from '../services/session.service.js';

export async function getDiscovery(req, res) {
  res.set('Cache-Control', 'no-store').json(await discovery.getDiscovery(req.valid.query, req.user));
}

/**
 * A search by hand costs coins, since it uses the GitHub limit. Joining a search that is already running is free,
 * and a search that adds nothing (or fails) gives the coins back when it ends.
 */
export async function startDiscovery(req, res) {
  const userId = req.user.id;
  const detail = `${req.valid.body.roleId.replace('-developer', '')}, ${req.valid.body.language}`;
  await loadWallet(userId);
  const started = await discovery.startDiscovery(req.valid.body, { beforeStart: () => spend(userId, 'search', { detail }) });
  started?.finished
    .then(async (run) => {
      if (run.counts.kept > 0) return;
      await loadWallet(userId);
      refund(userId, 'search', `${detail}: nothing new found`);
    })
    .catch((error) => logger.error('A search could not be refunded', { reason: error.name }));
  res.status(202).json(await discovery.getDiscovery(req.valid.body, req.user));
}

export async function getReady(req, res) {
  res.set('Cache-Control', 'no-store').json({ ready: await countReady() });
}

export async function startAnyTicket(req, res) {
  if (req.user) await loadTickets(req.user.id);
  const session = await pickOpenSourceSession(req.valid.body, req.user);
  res.status(201).json({ session: toPublicSession(session) });
}

/**
 * An exact open-source ticket costs coins, as an exact OnWard ticket does; a random one (above) is free.
 * Continuing work already begun on it is free.
 */
export async function startTicket(req, res) {
  if (!req.user) throw new AppError(401, 'SIGN_IN_REQUIRED', 'Sign in to choose a ticket. A random one from Start a simulation is free.');
  const { ticketId } = req.valid.params;
  await loadTickets(req.user.id);
  const ticket = await loadTicket(ticketId);
  const begun = sessionOn(ticketId, req.user.id);
  const continuing = begun && begun.status !== SESSION_STATUS.SUBMITTED;
  const session = await paidFor(continuing ? null : req.user, 'pick', ticket.fullName, () => openSourceSession(ticketId, req.user));
  res.status(201).json({ session: toPublicSession(session) });
}
