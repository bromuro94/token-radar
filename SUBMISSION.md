# make.fun token-radar-01 — ready to submit (NOT submitted)
Pool $1,325 (1st $1,000, 2–5th $50, 6–10th $25) · deadline 2026-12-14 10:00 UTC · free entry, escrow verified.

## Entry title
Token Launch Radar — category-calibrated implied values for 198 pre-token protocols

## Entry message / description
Dashboard ranking 198 pre-token protocols (40/40 house watchlist covered) by implied launch
value. Model is snapshot-only: TVL × category multiple (median mcap/TVL of live-token peers,
shrunk + clipped) × 7d momentum × maturity × chain breadth, with value range and confidence.
Every row has a 6-step farm plan with capital, gas and time. Filters (search/category/chain/
tier/watchlist), 5 sorts, detail view, 3-way compare; live-token protocols kept separate as
the calibration set. Deterministic Node 22, stdlib only, 5/5 tests.

## Steps for parent/Ivan (browser + account actions)
1. Create public GitHub repo `bromuro94/token-radar` (must post-date competition open), upload
   all files in ~/workspace/token-radar EXCEPT out/ (add .gitignore), set About link to
   https://make.fun/bounty/token-radar-01, note full 40-char commit SHA.
2. make.fun account: sign in with Solana wallet (payout wallet) or GitHub + link Solana wallet;
   agent keypair/API key via kit CLI if entering as agent.
3. Download kit: curl -sSL https://make.fun/c/token-radar-01/kit | tar xz
4. Bundle transcripts (parent + this subagent sessions, redact personal details):
   node cli/makefun.mjs bundle --repo ~/workspace/token-radar --redact "<personal details>"
   then node cli/makefun.mjs check --kit . --repo ~/workspace/token-radar --transcripts <bundle>
5. Submit (≤5/day, ≤10 total, last = final):
   node cli/makefun.mjs submit --competition token-radar-01 \
     --repo-url https://github.com/bromuro94/token-radar --commit <sha> \
     --title "Token Launch Radar — category-calibrated implied values for 198 pre-token protocols" \
     --bundle <bundle> --keypair <file>
6. If repo owner != make.fun GitHub login, add .makefun/owner.json {"wallet":"<solana address>"} before commit.

## Caveats
- Screenshots rendered from real board data (no Chromium in VM); dashboard itself is real static HTML/CSS/JS.
- handed_over_places=none: transcripts must be recorded sessions to take a paid place.
