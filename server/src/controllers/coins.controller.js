import { getWallet } from '../services/coins.service.js';

export async function getCoins(req, res) {
  res.set('Cache-Control', 'no-store').json(await getWallet(req.user.id));
}
