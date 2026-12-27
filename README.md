# ConicUI — Website & Interactive App Demo

**ConicUI — The AI business starter kit.** *Business, made simpler. Your products, marketing and sales, working together.*

A static, self-contained marketing site that doubles as a pitch asset: it states the problem, the solution, how AI is used (with explicit guardrails), who it is for, packaging, roadmap, and trust commitments. It also includes a full interactive demo of the logged in web application.

## Preview

Open `index.html` directly in a browser, or serve the folder locally (for example `npx serve .` or Python `python -m http.server`). No build step, dependencies, or external network requests are required. Fonts and images are bundled locally.

## What's included

- `index.html` — The full landing page, 12 sections, an interactive product preview, and the logged in app demo shell.
- `assets/css/styles.css` — Brand design system (Manrope + Inter, evergreen ink / forest green / coral / peach / sage / cream / gold palette, responsive layouts).
- `assets/js/main.js` — Landing page interactions (preview tabs, Content Studio demo, waiting list form submission, mobile menu).
- `assets/js/app-demo.js` — Interactive logged in ConicUI workspace demo.
- `assets/images/` — Six local free stock photographs from Magnific (formerly Freepik) plus the `logo-mark.svg` brand mark.
- `assets/fonts/` — Self-hosted variable WOFF2 fonts (`inter-latin.woff2`, `manrope-latin.woff2`).

## Logged in app demo

Click **Try the demo** in the header, **Open the app demo** in the roadmap, or **App demo** in the footer. The demo opens directly in the signed in workspace for a sample business, Amara's Studio, with six working views:

- **Overview**: live KPIs, quick actions, upcoming drafts, top products, recent activity.
- **Products & Customers**: search, add products, edit prices, archive or restore, add customers. Price edits flow through to price lists and new captions.
- **Content Studio**: choose a platform and generate 7 grounded drafts from saved products, edit captions, copy, approve, and return drafts to review.
- **Price Lists**: choose products, see exact source prices update live, copy the list or export a CSV.
- **Sales**: record or delete transactions, with gross, discount and net sales recalculated deterministically from the recorded unit prices.
- **Settings**: edit the business profile and currency, toggle privacy controls, export demo data as JSON, or reset the demo.

Press **Escape** or click **Exit demo** to return to the website. All sample data is illustrative and resets when you exit.

## Content notes

- All product figures in the interface preview and app demo are explicitly labelled as illustrative. Live accounts only show metrics calculated from data entered by the owner.
- AI guardrails follow the PRD: drafts only from saved business data, no invented prices, benefits, testimonials, reviews or availability, missing data flagged, nothing auto-published, and deterministic sales calculations from recorded transactions.
- Pricing and limits are presented as a freemium hypothesis to validate with small business owners, not final commercial terms.
- The waiting list form submits signups through Web3Forms to `hello@conicui.com` using the access key configured in `assets/js/main.js`. If delivery fails, visitors are given a direct email link to `hello@conicui.com`.

## Image credits

Photography sourced from [Magnific (formerly Freepik)](https://www.magnific.com/photos) free stock photos and stored locally in `assets/images/` for offline use.
