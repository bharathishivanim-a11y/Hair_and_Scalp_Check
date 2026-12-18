# Hair & Scalp Check

A web app that asks about a person's hair and scalp, looks at photos of it, and gives them a personal care plan:

- a daily routine (morning, evening, wash day, weekly)
- the types of product to use, and how and how often to use each
- ingredients to look for and to avoid, with the reason for each
- a clear answer on whether to see a doctor

## How it works

1. **Questions:** how the scalp feels, what bothers the person, how long it has lasted, warning signs, recent life events, habits and sensitivities.
2. **Photos:** up to three (crown, hairline/parting, lengths). Hair type, thickness and length are judged from the photos. People who prefer not to share photos answer three extra questions instead.
3. **Plan:** an AI model reads the answers and photos together and writes the plan.

### Doctor check

Warning signs are checked by rules in the app as well as by the AI, and the app always shows the more cautious of the two results. Bald patches, pain, sores, sudden clumps of hair, smooth shiny bald skin, and thyroid or hormone symptoms always point the person to a dermatologist.

### Without AI

If the AI is not available, the app builds the plan from the answers using its own rules, and the doctor check works the same way.

## Ingredient checker

Take a photo of the ingredient list on any hair product, or paste the list. Each ingredient is listed in label order with what it does and a colour:

- 🟢 **Green:** good for you
- 🔴 **Red:** best avoided for you
- 🟡 **Yellow:** fine to ignore (water, thickeners, safe preservatives)

A short verdict on the product and a count of each colour sit above the list, and the list can be filtered by colour. If the person has done the hair check, the colours follow their answers. For example, sulfates are red for dry or curly hair, oils are red when they have dandruff, and fragrance is red for sensitive skin. Without AI, pasted lists are checked against a built-in list of about 40 common ingredients.

## Running it

It is a single self-contained file. Open `index.html` in any browser.

The AI analysis uses the Claude artifact runtime (`claude.use("sample")`), so it only runs when the page is opened as a Claude artifact. To use AI elsewhere, replace that call with a request to your own server, which then calls an AI model that can read images.

## Disclaimer

This app gives general hair-care guidance, not a medical diagnosis. Patch-test new products before using them.
