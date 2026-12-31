import { SUBS_KEY, configureWebPush, hasRedis, readJsonBody, redisCmd, subHash, webpush } from './_store.js';

const MSG = {
  cs: ['Rodokmen týmů F1', 'Testovací push notifikace dorazila! Připomínky závodů fungují.'],
  en: ['F1 Family Tree', 'Test push notification received! Race reminders are active.'],
  de: ['F1 Stammbaum', 'Test-Push-Benachrichtigung erhalten! Rennerinnerungen sind aktiv.'],
  es: ['Árbol F1', '¡Notificación push de prueba recibida! Los avisos de carreras están activos.'],
  fr: ['Arbre F1', 'Notification push de test reçue ! Les rappels de course sont actifs.']
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!configureWebPush() || !hasRedis()) return res.status(503).json({ error: 'Web Push is not configured on the server.' });
  try {
    const body = await readJsonBody(req);
    if (!body?.endpoint) return res.status(400).json({ error: 'Missing endpoint' });
    const key = subHash(body.endpoint);
    const raw = await redisCmd(['HGET', SUBS_KEY, key]);
    if (!raw) return res.status(404).json({ error: 'Subscription not found' });
    const rec = JSON.parse(raw);
    const [title, text] = MSG[body.lang || rec.prefs?.lang] || MSG.cs;
    await webpush.sendNotification(
      rec.subscription,
      JSON.stringify({ title, body: text, url: '/#aktualni-sezona', tag: 'f1tree-test' })
    );
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Push send failed' });
  }
}
