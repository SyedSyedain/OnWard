import * as issueCatalog from '../services/issueCatalog.service.js';

/** The codebases students can be placed in, grouped by role on the client. No ticket details leave here. */
export function listSimulations(req, res) {
  res.json({ simulations: issueCatalog.listSimulations() });
}

/** Titles to choose from when a student pays to pick a ticket. Hints, tests and fixes stay on the server. */
export function listTickets(req, res) {
  res.json({ tickets: issueCatalog.listTickets(req.valid.query.roleId) });
}
