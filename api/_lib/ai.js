// Calls the Anthropic Messages API and returns the model's JSON answer.
// Photos are passed straight through in memory: they are never written to disk or logged.

const API_URL = 'https://api.anthropic.com/v1/messages';

export class HttpError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}

export async function askJSON({ system, text, images = [], maxTokens = 4000 }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new HttpError(500, 'server_not_configured');

  const content = [
    ...images.map(data => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })),
    { type: 'text', text }
  ];

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 55_000);
  let res;
  try {
    res = await fetch(API_URL, {
      method: 'POST',
      signal: ctrl.signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
        max_tokens: maxTokens,
        system,
        messages: [{ role: 'user', content }]
      })
    });
  } catch (e) {
    throw new HttpError(504, e.name === 'AbortError' ? 'ai_timeout' : 'ai_unreachable');
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 429 || res.status === 529) throw new HttpError(429, 'rate_limited');
  if (!res.ok) {
    // Log only the status, never the request (it contains health answers and photos).
    console.error('AI request failed with status', res.status);
    throw new HttpError(502, 'ai_error');
  }

  const data = await res.json();
  const out = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
  return parseJSON(out);
}

function parseJSON(s) {
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) throw new HttpError(502, 'bad_ai_output');
  try { return JSON.parse(s.slice(a, b + 1)); }
  catch { throw new HttpError(502, 'bad_ai_output'); }
}
