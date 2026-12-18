// GET /api/health  Lets the app check that the AI backend is set up.
import { cors } from './_lib/guard.js';

export default function handler(req, res) {
  if (cors(req, res)) return;
  const ready = !!process.env.ANTHROPIC_API_KEY;
  res.status(ready ? 200 : 503).json({ ok: ready });
}
