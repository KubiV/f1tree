import { SUBS_KEY, hasRedis, readJsonBody, redisCmd, subHash } from './_store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!hasRedis()) return res.status(503).json({ error: 'Push storage is not configured on the server.' });
  try {
    const body = await readJsonBody(req);
    const sub = body?.subscription;
    if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) {
      return res.status(400).json({ error: 'Invalid push subscription payload.' });
    }
    const prefs = body?.prefs || {};
    const record = {
      subscription: {
        endpoint: String(sub.endpoint),
        keys: { p256dh: String(sub.keys.p256dh), auth: String(sub.keys.auth) }
      },
      prefs: {
        race: prefs.race !== false,
        quali: prefs.quali !== false,
        sprint: prefs.sprint !== false,
        results: prefs.results !== false,
        lead: Math.max(5, Math.min(180, Number(prefs.lead) || 30)),
        lang: ['cs', 'en', 'de', 'es', 'fr'].includes(prefs.lang) ? prefs.lang : 'cs',
        favs: Array.isArray(prefs.favs) ? prefs.favs.slice(0, 40).map(String) : []
      },
      updatedAt: Date.now()
    };
    await redisCmd(['HSET', SUBS_KEY, subHash(sub.endpoint), JSON.stringify(record)]);
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to save subscription' });
  }
}
