# Monthly price and deals refresh

The `Monthly data refresh` GitHub workflow (`.github/workflows/data-refresh.yml`) runs this on the 1st of each month, and you can start it any time from the Actions tab. Claude Code does steps 2 to 6 inside the workflow. The workflow then validates the data, opens a PR, merges it and redeploys the site. It needs an `ANTHROPIC_API_KEY` (or `CLAUDE_CODE_OAUTH_TOKEN`) repository secret. A person can also follow the steps by hand.

1. Branch from `main`, named `data-refresh-YYYY-MM`.
2. Research current US prices with web search. For each entry in `data.json`, check the price and plan names. Use at least two recent sources where possible, the provider's own site first.
   - Update `price`, `annual`, `confidence` and `src`. Add any new source under `meta.sources` with its date.
   - `confirmed` means 2+ sources agree, `single` means one source, `estimate` means not verified. Upgrade an `estimate` once you find a source for it.
   - If sources conflict, use the newest and put the other figure in `note`.
3. Look widely for anything new:
   - **Services and tiers**: niche ones too (anime, horror, comedy and creator, British, faith, Spanish-language, sports, live TV).
   - **Bundles**: official ones.
   - **Perks**: from carriers, ISPs, memberships, cards, student, military and teacher programs.
   - **Promos**: limited-time ones.
   - Add each to the right list. Remove anything discontinued.
4. **Promos**:
   - Delete entries whose `expires` date has passed.
   - Add current promos with a real end date. If none is stated, use the end of the current month and say so in `note`.
   - Include `code` when one is needed.
5. Set `meta.asOf` to today.
6. Run `node scripts/validate-data.mjs` and fix anything it reports.
7. Open the app locally (`python3 -m http.server`) and check that the example setup loads without console errors.
8. If anything a user can see or do changed, update the README site summary (see CLAUDE.md).
9. Open a PR titled `Monthly data refresh: <Month YYYY>`. List what changed: price changes (old → new), additions, removals and expired promos. Then squash-merge it. Patrick asked for changes to merge automatically until he says otherwise. The workflow does this step for you.
