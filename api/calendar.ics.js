// Live F1 .ics calendar feed (RFC 5545) — works with webcal:// in Apple Calendar, Google Calendar, Outlook
const icsDt = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
const icsEsc = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

export default async function handler(req, res) {
  const host = req.headers.host || 'f1tree.kubiv.cz';
  const url = new URL(req.url, `https://${host}`);
  const year = Math.max(1950, Math.min(2030, Number(url.searchParams.get('year')) || new Date().getUTCFullYear()));
  const sessionsRaw = (url.searchParams.get('sessions') || 'race,quali,sprint').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  const sess = new Set(sessionsRaw.length ? sessionsRaw : ['race']);
  const alarm = Math.max(0, Math.min(1440, Number(url.searchParams.get('alarm') ?? 30) || 0));

  let races = [];
  try {
    const r = await fetch(`https://api.jolpi.ca/ergast/f1/${year}.json?limit=40`, {
      headers: { 'User-Agent': 'f1tree-calendar/1.0' }
    });
    if (r.ok) {
      const data = await r.json();
      races = data?.MRData?.RaceTable?.Races || [];
    }
  } catch {}

  const events = [];
  const stamp = icsDt(Date.now());
  const addEv = (uid, startIso, durMin, summary, loc, desc) => {
    const ms = Date.parse(startIso);
    if (!Number.isFinite(ms)) return;
    const lines = [
      'BEGIN:VEVENT',
      `UID:${uid}@f1tree.vercel.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsDt(ms)}`,
      `DTEND:${icsDt(ms + durMin * 60000)}`,
      `SUMMARY:${icsEsc(summary)}`,
      loc ? `LOCATION:${icsEsc(loc)}` : '',
      desc ? `DESCRIPTION:${icsEsc(desc)}` : '',
      ...(alarm > 0 ? ['BEGIN:VALARM', `TRIGGER:-PT${alarm}M`, 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(summary)}`, 'END:VALARM'] : []),
      'END:VEVENT'
    ].filter(Boolean);
    events.push(lines.join('\r\n'));
  };

  for (const r of races) {
    const rnd = Number(r.round);
    const loc = [r.Circuit?.circuitName, r.Circuit?.Location?.locality, r.Circuit?.Location?.country].filter(Boolean).join(', ');
    const nm = r.raceName || `Round ${rnd}`;
    if (sess.has('practice')) {
      [['FirstPractice', 'FP1', 60], ['SecondPractice', 'FP2', 60], ['ThirdPractice', 'FP3', 60]].forEach(([k, lb, dur]) => {
        if (r[k]?.date) addEv(`f1-${year}-r${rnd}-${lb.toLowerCase()}`, `${r[k].date}T${r[k].time || '12:00:00Z'}`, dur, `F1: ${nm} – ${lb}`, loc, `Formula 1 ${year} – Round ${rnd}`);
      });
    }
    if (sess.has('sprint')) {
      if (r.SprintQualifying?.date) addEv(`f1-${year}-r${rnd}-sq`, `${r.SprintQualifying.date}T${r.SprintQualifying.time || '14:00:00Z'}`, 45, `F1: ${nm} – Sprint Qualifying`, loc, `Formula 1 ${year} – Round ${rnd}`);
      if (r.Sprint?.date) addEv(`f1-${year}-r${rnd}-sprint`, `${r.Sprint.date}T${r.Sprint.time || '14:00:00Z'}`, 60, `F1: ${nm} – Sprint`, loc, `Formula 1 ${year} – Round ${rnd}`);
    }
    if (sess.has('quali') && r.Qualifying?.date) {
      addEv(`f1-${year}-r${rnd}-quali`, `${r.Qualifying.date}T${r.Qualifying.time || '14:00:00Z'}`, 60, `F1: ${nm} – Qualifying`, loc, `Formula 1 ${year} – Round ${rnd}`);
    }
    if (sess.has('race') && r.date) {
      addEv(`f1-${year}-r${rnd}-race`, `${r.date}T${r.time || '14:00:00Z'}`, 120, `F1: ${nm}`, loc, `Formula 1 ${year} – Round ${rnd} · https://${host}/#aktualni-sezona`);
    }
  }

  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//F1 Rodokmen//F1 Calendar//CS',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:Formula 1 (${year})`,
    'X-PUBLISHED-TTL:PT1H',
    ...events,
    'END:VCALENDAR',
    ''
  ].join('\r\n');

  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `inline; filename="f1-${year}-calendar.ics"`);
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(body);
}
