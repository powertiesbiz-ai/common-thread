# The Common Thread

A free daily word game from PowerTies, modeled on the hidden-theme
format: five clue words share one theme, the theme is never shown,
and the player finds it in as few words as possible. Same theme for
everyone each day, a two-minute round, a streak to protect, and a
shareable result. Part of the PowerTies Apps hub, listed in the
Games part as a free app.

- **Live:** https://powerties-common-thread.vercel.app
- **Stack:** Vite 5 + React 18 + TypeScript, plain CSS. No backend.
- **How it works:** the day's set is dealt in the browser from the
  calendar date (seeded PRNG), so every player gets the same set on
  the same day with no server. Seasonal (holiday) sets take priority
  inside their windows; otherwise the day's tier comes from a block
  schedule (20-day blocks, about 30% Easy / 45% Standard / 25% Hard,
  never three Hard days in a row) and the set is dealt from that
  tier's pool in a seeded no-repeat rotation: no set repeats until
  its whole tier pool has been dealt. Streaks live in the player's
  own browser (localStorage) — there is no player database, by design.
- **Play:** no sign-in. The hub card opens it free, signed in or out
  (the MLOT free-app precedent).

## The theme bank and the yearly freshness rule

Every set lives in ONE data file, `src/lib/bank.ts`, and carries a
`season` (the bank year it belongs to). The game deals only the
active season's sets (`ACTIVE_SEASON` at the top of the file).
Players with good memories will remember repeated sets, so the bank
is replaced yearly with a DATA-ONLY swap:

1. Write the new year's sets (same shape: theme, five words ordered
   hardest hint first and giveaway last, three decoys, tier,
   category, tags) with `season` set to the new year.
2. Replace the old sets in `bank.ts` with the new ones (or keep both
   years in the file; only the active season is dealt).
3. Set `ACTIVE_SEASON` to the new year.
4. Run `npm test` (bank integrity is pinned by tests) and ship.

No code changes are needed. The full procedure, with the v1 bank
printed set by set, is in the review document
`Common-Thread-Theme-Bank.docx/.pdf`.

## Develop

```bash
npm install
npm run dev     # local dev server
npm test        # dealing/streak/share/bank tests against src/lib
npm run build   # tsc + vite build
```
