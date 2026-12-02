import { request } from './httpClient.js';

export const simulationsApi = {
  /** The codebases students can be placed in: { id, name, roleId, description, issueCount }. */
  list: () => request('GET', '/simulations'),
  /** Ticket titles of a role, to choose one for coins: { simulationId, simulationName, issueId, title, area, difficulty }. */
  tickets: (roleId) => request('GET', `/simulations/tickets?${new URLSearchParams({ roleId })}`),
};
