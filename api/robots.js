const ALLOWED_HOST = /^[a-z0-9.-]+(?::\d+)?$/i;

export default function handler(req, res) {
  const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  const host = ALLOWED_HOST.test(rawHost) ? rawHost : 'f1tree.kubiv.cz';
  const proto = host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https';

  const body = `User-agent: *\nAllow: /\n\nSitemap: ${proto}://${host}/sitemap.xml\n`;

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=86400');
  res.status(200).send(body);
}
