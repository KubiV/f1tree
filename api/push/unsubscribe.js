import { SUBS_KEY, hasRedis, readJsonBody, redisCmd, subHash } from './_store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' });
  if (!hasRedis()) return res.status(200).json({ ok: true });
  try {
    const body = await readJsonBody(req);
    if (!body?.endpoint) return res.status(400).json({ error: 'Missing endpoint' });
    await redisCmd(['HDEL', SUBS_KEY, subHash(body.endpoint)]);
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to remove subscription' });
  }
}
