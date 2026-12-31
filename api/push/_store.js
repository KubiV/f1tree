import crypto from 'node:crypto';
import webpush from 'web-push';

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
export const SUBS_KEY = 'f1tree:push:subs';

export function hasRedis() {
  return Boolean(REDIS_URL && REDIS_TOKEN);
}

export function hasVapid() {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

export function configureWebPush() {
  if (!hasVapid()) return false;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:f1tree@vercel.app',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
  return true;
}

export function subHash(endpoint) {
  return crypto.createHash('sha256').update(String(endpoint || '')).digest('hex').slice(0, 32);
}

export async function redisCmd(args) {
  if (!hasRedis()) throw new Error('Redis storage is not configured (set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN).');
  const r = await fetch(REDIS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args)
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || `Redis HTTP ${r.status}`);
  return j.result;
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export { webpush };
