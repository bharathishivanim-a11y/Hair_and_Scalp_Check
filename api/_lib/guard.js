// Shared request checks: CORS, method, rate limit and input cleaning.
import { HttpError } from './ai.js';

// Origins allowed to call the API besides the site itself, comma separated.
// Add capacitor://localhost and https://localhost here if you wrap the app for the app stores.
const ALLOWED = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);

export function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'content-type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') { res.status(204).end(); return true; }
  return false;
}

// Best-effort limit per IP for each running server instance.
// For a busy public launch, swap this for a shared store such as Upstash Redis.
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
export function rateLimit(req) {
  const max = Number(process.env.RATE_LIMIT || 20);
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (list.length >= max) throw new HttpError(429, 'rate_limited');
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(t => now - t < WINDOW_MS)) hits.delete(k);
}

export function body(req) {
  if (req.method !== 'POST') throw new HttpError(405, 'method_not_allowed');
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  if (!b || typeof b !== 'object') throw new HttpError(400, 'bad_request');
  return b;
}

const ANSWER_KEYS = ['type', 'thick', 'len', 'scalp', 'concerns', 'dur', 'flags', 'events', 'wash', 'treat', 'habit', 'sens', 'age', 'sex', 'note'];
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');

export function cleanAnswers(a) {
  const out = {};
  if (!a || typeof a !== 'object') return out;
  for (const k of ANSWER_KEYS) {
    const v = a[k];
    if (Array.isArray(v)) out[k] = v.filter(x => typeof x === 'string').slice(0, 15).map(x => x.slice(0, 80));
    else if (typeof v === 'string') out[k] = v.slice(0, k === 'note' ? 600 : 80);
  }
  return out;
}

export function cleanText(v, n) { return str(v, n).trim(); }

// Each photo is a base64 JPEG made by the app (resized on the phone first).
const MAX_PHOTO = 1_500_000, MAX_TOTAL = 4_000_000;
export function cleanPhotos(list, maxCount) {
  if (!Array.isArray(list)) return [];
  const photos = list.slice(0, maxCount).filter(p => typeof p === 'string' && p.startsWith('/9j/'));
  if (photos.some(p => p.length > MAX_PHOTO) || photos.reduce((s, p) => s + p.length, 0) > MAX_TOTAL)
    throw new HttpError(413, 'photo_too_large');
  return photos;
}

export function send(res, fn) {
  return fn().then(
    data => res.status(200).json(data),
    e => {
      const status = e instanceof HttpError ? e.status : 500;
      if (!(e instanceof HttpError)) console.error('Unexpected error:', e?.message);
      res.status(status).json({ error: e instanceof HttpError ? e.code : 'server_error' });
    }
  );
}
