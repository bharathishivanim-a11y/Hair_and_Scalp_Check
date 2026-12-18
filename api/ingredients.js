// POST /api/ingredients  { photo?: base64 JPEG, text?: string, productType?: string, answers?: object }
// Reads a product's ingredient list and rates each ingredient. Nothing is stored.
import { askJSON, HttpError } from './_lib/ai.js';
import { cors, rateLimit, body, cleanAnswers, cleanPhotos, cleanText, send } from './_lib/guard.js';
import { INGR_SYSTEM, ingredientsPrompt } from './_lib/prompts.js';

export default function handler(req, res) {
  if (cors(req, res)) return;
  return send(res, async () => {
    const b = body(req);
    rateLimit(req);
    const photos = cleanPhotos(b.photo ? [b.photo] : [], 1);
    const text = cleanText(b.text, 4000);
    if (!photos.length && !text) throw new HttpError(400, 'missing_ingredients');
    const out = await askJSON({
      system: INGR_SYSTEM,
      text: ingredientsPrompt({ photo: photos.length > 0, text, productType: cleanText(b.productType, 40), answers: cleanAnswers(b.answers) }),
      images: photos,
      maxTokens: 6000
    });
    if (!out || typeof out !== 'object' || (!Array.isArray(out.ingredients) && out.readable !== false)) throw new HttpError(502, 'bad_ai_output');
    return out;
  });
}
