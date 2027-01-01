const ALLOWED_HOST = /^[a-z0-9.-]+(?::\d+)?$/i;
const LASTMOD = '2026-12-31';
const LANGS = [
  { code: 'cs', path: '/' },
  { code: 'en', path: '/?lang=en' },
  { code: 'de', path: '/?lang=de' },
  { code: 'es', path: '/?lang=es' },
  { code: 'fr', path: '/?lang=fr' }
];

export default function handler(req, res) {
  const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  const host = ALLOWED_HOST.test(rawHost) ? rawHost : 'f1tree.kubiv.cz';
  const proto = host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https';
  const origin = `${proto}://${host}`;

  const alternates = [
    ...LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l.code}" href="${origin}${l.path}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}/?lang=en"/>`
  ].join('\n');

  const urls = LANGS.map(l => [
    '  <url>',
    `    <loc>${origin}${l.path}</loc>`,
    alternates,
    `    <lastmod>${LASTMOD}</lastmod>`,
    '    <changefreq>weekly</changefreq>',
    '    <priority>1.0</priority>',
    '  </url>'
  ].join('\n')).join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    urls,
    '</urlset>',
    ''
  ].join('\n');

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=86400');
  res.status(200).send(xml);
}
