/**
 * Names for what a request does. Only the pattern of an address is ever kept: a real address can hold a
 * ticket's id or a link's token, which open things, so it never reaches the dashboard.
 */

const ID = '[^/]+';

/** [method, address pattern, what the student did] */
const ROUTES = [
  ['GET', '/simulations', 'Listed the projects'],
  ['GET', '/git/:token/:name/info/refs', 'Opened a ticket in VS Code'],
  ['POST', '/git/:token/:name/git-upload-pack', 'Cloned a ticket in VS Code'],
  ['GET', '/auth/me', 'Checked the account'],
  ['POST', '/auth/logout', 'Signed out'],
  ['GET', '/auth/:provider/start', 'Started to sign in'],
  ['GET', '/auth/:provider/callback', 'Finished signing in'],
  ['POST', '/sessions', 'Started a ticket'],
  ['GET', '/sessions/:ticket', 'Opened a ticket'],
  ['POST', '/sessions/:ticket/manager/messages', 'Messaged the manager'],
  ['POST', '/sessions/:ticket/workspace', 'Started work'],
  ['DELETE', '/sessions/:ticket/workspace', 'Reset the code'],
  ['GET', '/sessions/:ticket/files', 'Listed the files'],
  ['GET', '/sessions/:ticket/files/content', 'Opened a file'],
  ['PUT', '/sessions/:ticket/files/content', 'Saved a file'],
  ['GET', '/sessions/:ticket/local-copy', 'Downloaded the ticket'],
  ['POST', '/sessions/:ticket/local-copy/link', 'Made a VS Code link'],
  ['GET', '/sessions/:ticket/local-copy/state', 'Compared a local copy'],
  ['POST', '/sessions/:ticket/local-copy', 'Imported local work'],
  ['POST', '/sessions/:ticket/test-runs', 'Ran the tests'],
  ['POST', '/sessions/:ticket/teammate/messages', 'Asked a teammate'],
  ['GET', '/sessions/:ticket/speech', 'Listened to a reply'],
  ['POST', '/sessions/:ticket/speech', 'Spoke a message'],
  ['GET', '/sessions/:ticket/changes', 'Looked at the changes'],
  ['POST', '/sessions/:ticket/reviews', 'Asked for a review'],
  ['POST', '/sessions/:ticket/submission', 'Submitted the ticket'],
  ['GET', '/send', 'Compared from VS Code'],
  ['POST', '/send', 'Sent files from VS Code'],
  ['GET', '/tasks', 'Opened the task list'],
  ['GET', '/discovery', 'Looked at open source'],
  ['POST', '/discovery', 'Searched open source'],
  ['GET', '/discovery/ready', 'Listed open-source tickets'],
  ['POST', '/discovery/sessions', 'Started an open-source ticket'],
  ['POST', '/discovery/tickets/:ticket/sessions', 'Started an open-source ticket'],
  ['POST', '/records/restore', 'Restored a work record'],
  ['GET', '/records/:record', 'Opened a work record'],
].map(([method, pattern, action]) => ({
  method,
  route: `/api${pattern}`,
  action,
  matches: new RegExp(`^/api${pattern.replaceAll(/:\w+/g, ID)}/?$`),
}));

const UNKNOWN = { route: '(unknown address)', action: 'Asked for an unknown address' };

/** @returns {{ route: string, action: string }} */
export function actionOf(method, address) {
  const asked = method === 'HEAD' ? 'GET' : method;
  return ROUTES.find((entry) => entry.method === asked && entry.matches.test(address)) ?? UNKNOWN;
}

/** The pages of the web app, as it reports them. */
export const PAGES = {
  home: 'Opened the home page',
  briefing: 'Opened a briefing',
  workspace: 'Opened the workspace',
  review: 'Opened the results',
  record: 'Opened a work record page',
  tasks: 'Opened My tasks',
  'open-source': 'Opened Open source',
  profile: 'Opened the profile',
  unknown: 'Opened a page that does not exist',
};
