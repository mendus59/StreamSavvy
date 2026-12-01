# StreamSavvy

<!-- site-summary:start -->
<!-- This section is this project's card on https://patmendus.com and is copied there daily.
     Keep it true of what's on main: one plain-text summary line (max 160 characters), then 1-6 short bullets.
     See CLAUDE.md ("Site summary"). -->
A US streaming deal finder that shows the cheapest mix of plans, bundles, perks and card credits for the services you already pay for or want to add.

- Covers 37 services, from Netflix and Disney+ to niche picks like Dropout, Crunchyroll, Shudder, Criterion and BritBox, plus live TV.
- Enter what you actually pay for each plan or bundle, including ones you get free or at a promo price.
- Tick the memberships, carriers, internet providers, credit cards and discounts you have, like Amazon Prime, Verizon, T-Mobile, Xfinity, Amex or student pricing.
- Add services you're thinking about and see what they would really cost you.
- Get a keep, switch and cancel plan with your new monthly total and yearly savings, plus limited-time promos and codes.
- Prices and deals are refreshed every month.
<!-- site-summary:end -->

<!-- site-icon: favicon.svg -->
<!-- site-screenshot: docs/screenshot.jpg -->
![Screenshot of StreamSavvy](docs/screenshot.jpg)

**Live site:** https://patmendus.com/StreamSavvy/

Find cheaper ways to pay for the streaming services you already have, or the cheapest way to add new ones.

- Enter what you pay for each plan or bundle.
- Tick the memberships, carriers and cards you have (Amazon Prime, Walmart+, Verizon, T-Mobile, Xfinity, Spectrum, Amex…).
- Pick services you're thinking about.

The app finds the lowest-cost mix of plans, bundles, perks and card credits that covers everything at the same quality or better, and lists other ideas and limited-time promos.

## Running it

It's a static site: `index.html` + `data.json`, no build step. Deployed to GitHub Pages from `main` by the `Deploy to GitHub Pages` workflow. Locally: `python3 -m http.server` and open http://localhost:8000.

## Updating prices

All pricing lives in `data.json` (US only). It's refreshed monthly by the `Monthly data refresh` GitHub workflow, which follows [docs/UPDATING.md](docs/UPDATING.md) and needs an `ANTHROPIC_API_KEY` repository secret. Check your edits with `node scripts/validate-data.mjs`.

- `meta.asOf` — the date prices were last checked. Bump it when you update.
- `meta.sources` — where prices came from. Each item references one by key in `src`.
- `confidence` — `confirmed` (2+ sources agree), `single` (one source) or `estimate` (not yet verified). Shown on the page as a colored dot.
- `level` — 1 = with ads / basic, 2 = ad-free / standard, 3 = premium. A plan or bundle covers a need when its level is at least the level needed.
- `services[].plans` — standalone plans; `annual` adds a pay-yearly option.
- `bundles` — official multi-service bundles.
- `accounts`: memberships, carriers, ISPs, cards and discount programs (`kind`: membership, switch, card or eligibility).
- `accounts` + `perks` — streaming included with a membership, carrier, ISP or card. A perk only counts when the user has its `requires` account; perks sharing an `exclusive` key are pick-one.
- `cardCredits` — monthly statement credits applied to eligible services bought direct.
- `promos` — limited-time deals; they hide automatically after `expires`.
