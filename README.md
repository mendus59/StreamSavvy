# StreamSavvy

Find cheaper ways to pay for the streaming services you already have, or the cheapest way to add new ones.

- Enter what you pay for each plan or bundle.
- Tick the memberships, carriers and cards you have (Amazon Prime, Walmart+, Verizon, T-Mobile, Xfinity, Spectrum, Amex…).
- Pick services you're thinking about.

The app finds the lowest-cost mix of plans, bundles, perks and card credits that covers everything at the same quality or better, and lists other ideas and limited-time promos.

## Running it

It's a static site: `index.html` + `data.json`, no build step. Served by GitHub Pages from `main`. Locally: `python3 -m http.server` and open http://localhost:8000.

## Updating prices

All pricing lives in `data.json` (US only).

- `meta.asOf` — the date prices were last checked. Bump it when you update.
- `meta.sources` — where prices came from. Each item references one by key in `src`.
- `confidence` — `confirmed` (2+ sources agree), `single` (one source) or `estimate` (not yet verified). Shown on the page as a colored dot.
- `level` — 1 = with ads / basic, 2 = ad-free / standard, 3 = premium. A plan or bundle covers a need when its level is at least the level needed.
- `services[].plans` — standalone plans; `annual` adds a pay-yearly option.
- `bundles` — official multi-service bundles.
- `accounts` + `perks` — streaming included with a membership, carrier, ISP or card. A perk only counts when the user has its `requires` account; perks sharing an `exclusive` key are pick-one.
- `cardCredits` — monthly statement credits applied to eligible services bought direct.
- `promos` — limited-time deals; they hide automatically after `expires`.
