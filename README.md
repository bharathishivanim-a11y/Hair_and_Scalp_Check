# Hair & Scalp Check

A web app that asks about a person's hair and scalp, looks at photos of it, and gives them a personal care plan. It can also read a product's ingredient list and explain each ingredient. It runs in any phone browser and can be installed on Android and iPhone home screens like an app.

## What it does

**Hair check**

1. **Questions:** how the scalp feels, what bothers the person, how long it has lasted, warning signs, recent life events, habits and sensitivities.
2. **Photos:** up to three (crown, hairline/parting, lengths). Hair type, thickness and length are judged from the photos. People who prefer not to share photos answer three extra questions instead.
3. **Plan:**
   - a daily routine (morning, evening, wash day, weekly)
   - the types of product to use, and how and how often to use each
   - ingredients to look for and to avoid, with the reason for each
   - a clear answer on whether to see a doctor

**Ingredient checker**

Take a photo of the ingredient list on any hair product, or paste the list. Each ingredient is explained and marked:

- 🟢 **Green:** good for you
- 🔴 **Red:** best avoided for you
- 🟡 **Yellow:** fine to ignore

If the person has done the hair check, the colours follow their answers. For example, sulfates are red for dry or curly hair, and oils are red when they have dandruff.

**Doctor check**

Warning signs are checked by rules in the app as well as by the AI, and the app always shows the more cautious of the two results. Bald patches, pain, sores, sudden clumps of hair, smooth shiny bald skin, and thyroid or hormone symptoms always point the person to a dermatologist.

## How it is built

```
index.html              the whole app (one file)
manifest.webmanifest    lets phones install it as an app
sw.js                   lets the installed app open offline
icons/                  app icons for Android and iPhone
api/plan.js             POST /api/plan         answers + photos → care plan
api/ingredients.js      POST /api/ingredients  photo or text → rated ingredient list
api/health.js           GET  /api/health       tells the app the AI is ready
api/_lib/               AI call, prompts, input checks and rate limiting
```

The backend is a set of small serverless functions. They:

- keep the AI API key on the server, never in the app
- build the AI instructions on the server, so the API can't be used as a general chatbot
- check and trim every input: known answer fields only, JPEG photos only, size limits
- limit each person to 20 requests every 10 minutes (you can change this)

**Photos are never stored.** They are resized on the phone, sent to the AI with the request, and dropped from memory when the answer comes back. They are not saved to disk or written to logs.

### Where the AI comes from

The app picks automatically:

| Where it runs | AI used |
| --- | --- |
| Your deployed site (e.g. Vercel) | this backend |
| Inside Claude, as an artifact | Claude's built-in AI |
| Opened as a file, or no backend | no AI: the plan comes from built-in rules and the ingredient checker uses a built-in list of ~40 ingredients |

## Deploy it (Vercel, about 5 minutes)

1. Get an API key from [console.anthropic.com](https://console.anthropic.com). Each analysis is billed to that account; requests with photos cost more than text alone.
2. Sign in to [vercel.com](https://vercel.com) with GitHub, click **Add New → Project**, and import this repo. Leave the framework as **Other** and the build settings empty.
3. Under **Environment Variables**, add `ANTHROPIC_API_KEY` with your key.
4. Click **Deploy**. Your app will be live at `https://<project>.vercel.app`.

Optional settings (see `.env.example`):

| Variable | Default | What it does |
| --- | --- | --- |
| `ANTHROPIC_MODEL` | `claude-sonnet-5-5` | which AI model to use |
| `RATE_LIMIT` | `20` | requests per person every 10 minutes |
| `ALLOWED_ORIGINS` | empty | extra sites or apps allowed to call the API |

To run it on your computer: `npm i -g vercel`, put your key in `.env.local`, then run `vercel dev`.

## Install it on a phone

Open your deployed address on the phone, then:

- **Android (Chrome):** tap **⋮ → Install app** (or **Add to Home screen**).
- **iPhone / iPad (Safari):** tap **Share → Add to Home Screen**.

It opens full screen with its own icon. Tapping a photo box opens the camera on both.

## Putting it in the app stores (later)

To publish to Google Play and the App Store, wrap the same `index.html` with [Capacitor](https://capacitorjs.com):

1. Set `<meta name="api-base" content="https://<project>.vercel.app">` in `index.html` so the app knows where the backend is.
2. Add `capacitor://localhost,https://localhost` to `ALLOWED_ORIGINS` in Vercel.

The backend doesn't need any other changes.

## Before a public launch

- Write a privacy policy that explains how photos are handled. They count as health-related data.
- Have a dermatologist review the warning-sign rules and the ingredient advice.
- For heavy traffic, move the rate limit to a shared store (such as Upstash Redis) and set a monthly spending limit in the Anthropic console.

## Disclaimer

This app gives general hair-care guidance, not a medical diagnosis. Patch-test new products before using them.
