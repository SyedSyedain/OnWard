/** Tells devices apart, so active ones can be counted. Only a hash is kept, with a key that changes at every start. */

import { createHmac, randomBytes } from 'node:crypto';
import { config } from '../../config/env.js';
import { readCookie } from '../../lib/cookies.js';

const secret = randomBytes(32);
const hash = (text) => createHmac('sha256', secret).update(text).digest('base64url');

export const deviceCookieName = config.nodeEnv === 'production' ? '__Host-onward_device' : 'onward_device';
export const DEVICE_ID = /^[\w-]{16,64}$/;

/** @returns {'desktop' | 'phone' | 'tablet' | 'vscode' | 'other'} */
function kindOf(req) {
  const agent = req.get('User-Agent') ?? '';
  if (req.get('Authorization')?.startsWith('Bearer ') || /^git\//i.test(agent)) return 'vscode';
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(agent)) return 'tablet';
  if (/Mobi|iPhone/i.test(agent)) return 'phone';
  return /Mozilla/.test(agent) ? 'desktop' : 'other';
}

/** @param {string} [id] the id a browser made for itself */
export function deviceOf(req, id = readCookie(req, deviceCookieName)) {
  const kind = kindOf(req);
  if (id && DEVICE_ID.test(id)) return { key: hash(`id:${id}`), kind };
  // A browser reports itself right after its first requests; counting those as well would count it twice.
  if (kind === 'desktop' || kind === 'phone' || kind === 'tablet') return { key: null, kind };
  // Not the address: behind the hosts' proxies it changes from one request to the next.
  return { key: hash(`agent:${req.get('Authorization') ?? ''}:${req.get('User-Agent') ?? ''}`), kind };
}
