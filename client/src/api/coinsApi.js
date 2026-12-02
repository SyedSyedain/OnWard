import { request } from './httpClient.js';

export const coinsApi = {
  /** The signed-in student's balance, latest history and prices. */
  get: () => request('GET', '/coins'),
};
