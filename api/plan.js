// POST /api/plan  { answers, slots: [photo slot names], photos: [base64 JPEG] }
// Returns the personal hair-care plan as JSON. Nothing is stored.
import { askJSON, HttpError } from './_lib/ai.js';
import { cors, rateLimit, body, cleanAnswers, cleanPhotos, send } from './_lib/guard.js';
import { PLAN_SYSTEM, planPrompt, SLOTS } from './_lib/prompts.js';

export default function handler(req, res) {
  if (cors(req, res)) return;
  return send(res, async () => {
    const b = body(req);
    rateLimit(req);
    const answers = cleanAnswers(b.answers);
    if (!answers.scalp && !answers.concerns) throw new HttpError(400, 'missing_answers');
    const photos = cleanPhotos(b.photos, 3);
    const slots = (Array.isArray(b.slots) ? b.slots : []).filter(s => SLOTS.includes(s)).slice(0, photos.length);
    while (slots.length < photos.length) slots.push('Photo');
    const plan = await askJSON({ system: PLAN_SYSTEM, text: planPrompt(answers, slots), images: photos, maxTokens: 4000 });
    if (!plan || typeof plan !== 'object' || !plan.routine) throw new HttpError(502, 'bad_ai_output');
    return plan;
  });
}
