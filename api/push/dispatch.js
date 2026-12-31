import { SUBS_KEY, configureWebPush, hasRedis, redisCmd, webpush } from './_store.js';

const LABEL = {
  cs: { race: 'Velká cena', quali: 'Kvalifikace', sprint: 'Sprint', startsIn: (nm, m) => `${nm} startuje za ${m} min!` },
  en: { race: 'Grand Prix', quali: 'Qualifying', sprint: 'Sprint', startsIn: (nm, m) => `${nm} starts in ${m} min!` },
  de: { race: 'Großer Preis', quali: 'Qualifying', sprint: 'Sprint', startsIn: (nm, m) => `${nm} startet in ${m} Min.!` },
  es: { race: 'Gran Premio', quali: 'Clasificación', sprint: 'Sprint', startsIn: (nm, m) => `¡${nm} comienza en ${m} min!` },
  fr: { race: 'Grand Prix', quali: 'Qualifications', sprint: 'Sprint', startsIn: (nm, m) => `${nm} démarre dans ${m} min !` }
};

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.authorization || '';
    if (auth !== `Bearer ${secret}`) return res.status(401).json({ error: 'Unauthorized' });
  }
  if (!configureWebPush() || !hasRedis()) {
    return res.status(503).json({ error: 'Web Push or Redis is not configured.' });
  }

  const year = new Date().getUTCFullYear();
  let races = [];
  try {
    const r = await fetch(`https://api.jolpi.ca/ergast/f1/${year}.json?limit=40`, {
      headers: { 'User-Agent': 'f1tree-push-dispatch/1.0' }
    });
    if (r.ok) {
      const j = await r.json();
      races = j?.MRData?.RaceTable?.Races || [];
    }
  } catch (err) {
    return res.status(502).json({ error: 'Failed to fetch F1 schedule' });
  }

  const now = Date.now();
  const upcoming = [];
  for (const r of races) {
    const rnd = Number(r.round);
    const nm = r.raceName || `Round ${rnd}`;
    const checks = [
      ['race', r.date, r.time],
      ['quali', r.Qualifying?.date, r.Qualifying?.time],
      ['sprint', r.Sprint?.date, r.Sprint?.time]
    ];
    for (const [kind, d, t] of checks) {
      if (!d) continue;
      const ts = Date.parse(`${d}T${t || '14:00:00Z'}`);
      const mins = Math.round((ts - now) / 60000);
      if (mins > 0 && mins <= 185) {
        upcoming.push({ id: `${year}-r${rnd}-${kind}`, kind, name: nm, circuit: r.Circuit?.circuitName || '', mins });
      }
    }
  }

  if (!upcoming.length) {
    return res.status(200).json({ ok: true, checked: races.length, upcoming: 0, sent: 0 });
  }

  const rawSubs = await redisCmd(['HGETALL', SUBS_KEY]);
  const entries = [];
  if (Array.isArray(rawSubs)) {
    for (let i = 0; i < rawSubs.length; i += 2) entries.push([rawSubs[i], rawSubs[i + 1]]);
  } else if (rawSubs && typeof rawSubs === 'object') {
    entries.push(...Object.entries(rawSubs));
  }

  let sent = 0;
  let removed = 0;
  for (const [hash, jsonStr] of entries) {
    let rec;
    try { rec = JSON.parse(jsonStr); } catch { continue; }
    const prefs = rec.prefs || {};
    const lead = Number(prefs.lead) || 30;
    const tx = LABEL[prefs.lang] || LABEL.cs;

    for (const ev of upcoming) {
      if (!prefs[ev.kind]) continue;
      if (ev.mins > lead || ev.mins < Math.max(1, lead - 20)) continue;
      const dedupeKey = `f1tree:push:sent:${ev.id}:${hash}`;
      const already = await redisCmd(['GET', dedupeKey]);
      if (already) continue;

      const payload = JSON.stringify({
        title: `F1 · ${tx[ev.kind]}`,
        body: `${tx.startsIn(ev.name, ev.mins)}${ev.circuit ? ` (${ev.circuit})` : ''}`,
        url: '/#aktualni-sezona',
        tag: ev.id
      });
      try {
        await webpush.sendNotification(rec.subscription, payload);
        await redisCmd(['SET', dedupeKey, '1', 'EX', '86400']);
        sent++;
      } catch (err) {
        if (err?.statusCode === 404 || err?.statusCode === 410) {
          await redisCmd(['HDEL', SUBS_KEY, hash]);
          removed++;
          break;
        }
      }
    }
  }

  res.status(200).json({ ok: true, upcoming: upcoming.length, subscribers: entries.length, sent, removed });
}
