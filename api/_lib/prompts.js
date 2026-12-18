// The instructions sent to the AI. Kept on the server so the API can't be used as a general chatbot.

export const SLOTS = ['Scalp at the crown', 'Hairline / parting', 'Lengths and ends'];

export const PLAN_SYSTEM = 'You are a careful trichology assistant inside a consumer hair and scalp app. You do not diagnose; you describe what you see and give safe, evidence-based home care, and say plainly when a doctor (dermatologist) is needed. You always answer with JSON only.';

export function planPrompt(a, slots) {
  const n = slots.length;
  return `User answers (JSON): ${JSON.stringify(a)}
Photos attached: ${n}${n ? ` (in order: ${slots.join(', ')})` : ''}. ${n
    ? 'The user was NOT asked about hair type, strand thickness or length: judge these from the photos and state them in hair_type (say if a photo does not show enough to tell). Also note visible oiliness, flakes, redness, scalp visibility/density, breakage and any patches. If a photo is blurry, too dark, or not of hair/scalp, say so in photo_observations and rely on the answers.'
    : 'The user chose not to share photos, so hair type, thickness and length come from their answers.'}
Rules: no brand names, only product types and ingredients. Be specific about how to use each product (amount, where, how long to leave on, frequency). Prefer ingredients with real evidence (e.g. ketoconazole, zinc pyrithione, selenium sulfide, salicylic acid, piroctone olamine, minoxidil, panthenol, glycerin, ceramides, dimethicone) and say when evidence is weak. Do not suggest prescription drugs as self-treatment; you may name them as things a doctor may discuss. Under 18 or pregnant/postpartum: be conservative. Keep each string under 40 words. Plain, friendly English.
Return ONLY JSON with this shape:
{"summary":"2-3 sentences","hair_type":"","scalp_type":"","photo_observations":["..."],"doctor":{"level":"none|consider|soon|urgent","reason":"","who":"e.g. dermatologist"},"routine":{"morning":["step: how"],"evening":["..."],"wash_day":["..."],"weekly":["..."]},"products":[{"type":"","why":"","how":"","often":""}],"look_for":[{"name":"","why":""}],"avoid":[{"name":"","why":""}],"lifestyle":["..."],"recheck":"when to expect results and when to retake photos"}
Give 3-6 products, 5-8 look_for, 4-7 avoid.`;
}

export const INGR_SYSTEM = 'You are a friendly cosmetic chemist helping someone understand the ingredient (INCI) list of a hair product. You always answer with JSON only.';

export function ingredientsPrompt({ photo, text, productType, answers }) {
  const has = !!answers.scalp;
  return `${photo
    ? 'Read the ingredient list in the attached photo exactly as printed, in order. Do not invent ingredients that are not visible. If part is cut off or blurry, include only what you can read and say so in "note". If the photo shows no ingredient list, return readable:false.'
    : 'The ingredient list, as typed by the user: ' + JSON.stringify(text)}
Product type: ${productType || 'not given'}.
About this person's hair (may be empty): ${JSON.stringify(has ? { answers } : {})}
For every ingredient, in label order, give: "name" (as printed, tidy capitalisation), "does" (what it does in the product, plain words, at most 14 words), "rating", and "why" (why that rating for this person, at most 18 words).
rating is "good" when it helps this person's hair or scalp or is a well-proven beneficial ingredient; "bad" when it is likely to irritate, dry out, cause build-up or work against their concerns, or is a known strong allergen; "neutral" for water, fillers, pH adjusters, thickeners, solvents and preservatives at safe levels that can be ignored. Be fair and not alarmist: most preservatives are neutral. Rate fragrance and fragrance allergens "bad" only if they are sensitive, otherwise "neutral".
Return ONLY JSON: {"readable":true,"product":"what kind of product this looks like","verdict":"1-2 sentences: overall, is this a good match for them and why","note":"anything unreadable or a caveat, else empty","ingredients":[{"name":"","does":"","rating":"good|bad|neutral","why":""}]}`;
}
