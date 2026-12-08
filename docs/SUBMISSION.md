# Gnome Tavern Hackathon — Submission checklist

Hackathon: **Gnome Tavern Hackathon | Gno.land** (organizer GnoLand,
DoraHacks hosts only). Categories: dApp, Realm, Tool, Demo — Questboard
is a **dApp + Realm**.

## Key dates (2026)

- Submit closes: **18 Dec 01:00 UTC / 08:00 WIB**
- Judging: 18–21 Dec
- Winners + KYC contact: 21 Dec; KYC deadline 22 Dec
- Prizes paid: 23–24 Dec, in GNOT

## Prizes

Total $40,000 in GNOT. Upfront $10,000 / 16 projects: 1st $2,000,
2nd $1,000, 14 Builder Awards $500 each (one upfront prize per
project). Retention up to $30,000 extra (total up to 4x upfront) at
month-3 and month-6 checkpoints — not guaranteed, requires mainnet
live, monthly releases, usage, MAU, another project importing it,
followers, and public updates.

## Judging

Technical 40%, user appeal 20%, creativity 20%, docs + demo 20%.
Judges are the Gno.land team.

## Mandatory submission items

| Item | Status (2026-12-08) |
|---|---|
| Live testnet deployment + link | ✅ LIVE — escrow + board on Onyx (see README for tx hashes) |
| Public repo | ✅ https://github.com/xxcode66-source/questboard |
| Genuine Gno component | ✅ escrow package + board realm, Gno v1.8 API |
| README | ✅ honest, test counts verified |
| Demo video | ⏳ NOT YET — script in `docs/DEMO_SCRIPT.md` |
| Short description | ⏳ write on DoraHacks submit |

No working deployment / repo / real Gno = disqualified.

## What is done and verified

- `gno test`: escrow 15/15, board 13/13 (Gno v1.8.1), `gno fmt` +
  `gno lint` clean.
- Web build passes (Next.js 14, 5 routes), `/bounties` +
  `/leaderboard` read the live realm from gnoweb.
- Board rewrite to the Gno v1.8 API: `cur.Previous()`, RealmSend
  banker, `unsafe.OriginSend()` + `IsUserCall` guard, `nt/avl/v0`,
  sanitized `Render()`, `ClaimExpired`, leaderboard + profile routes.

## Still to do before submitting

1. ~~Deploy escrow + board to Onyx~~ — ✅ done 8 Dec ~18:15 WIB, E2E tested on-chain.
2. ~~Verify the live gnoweb page + web `/bounties` against the deployment~~ — ✅ gnoweb home + `:open`/`:leaderboard`/`:help`/`:bounty/b000001` all 200; web build passes (deploy the site to Vercel to verify `/bounties` live).
3. Record the demo video (≤ 3 min, script in `docs/DEMO_SCRIPT.md`).
4. Submit on DoraHacks with the live link, repo, video, and description.
