# Questboard — Demo video script (target ≤ 3 min)

Record against the **live Onyx deployment** (gnoweb + web site), not
against local files. Show the real realm page and real transactions.

## 0:00–0:20 — What it is

- "Questboard is a tavern-themed bounty board on Gno.land. Anyone can
  post a bounty, lock GNOT in escrow, and pay a builder on approval."
- Show the web landing page and the gnoweb realm page.

## 0:20–1:00 — Post a bounty

- `gnokey maketx call ... PostBounty -send="5000000ugnot"` — show the
  command and the new bounty on `/bounties` (id `b000001`, reward 5 GNOT).
- Point out the escrow: the reward is locked in the realm, not held by
  anyone.

## 1:00–1:40 — Claim + submit

- A second key claims the bounty, then submits a work link.
- Show the bounty detail page: status Claimed → Submitted.

## 1:40–2:20 — Approve = pay

- The poster approves. Show the worker's balance going up by 5 GNOT
  and the bounty moving to Completed / the leaderboard updating.

## 2:20–2:50 — The edges

- Reject twice → bounty re-opens for a new worker (escrow stays locked).
- `ClaimExpired` on an overdue bounty → poster refunded; on an overdue
  submitted bounty → worker paid.

## 2:50–3:00 — Close

- Repo link, live gnoweb link, and the line: "Built on Gno.land,
  Gnome Tavern Hackathon."
