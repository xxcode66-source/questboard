# Questboard — Demo video script (target ≤ 3 min)

> **RECORDED 2026-12-08** — video **v2** is the current version:
> `~/workspace/your_files/questboard-demo-video-v2.mp4`
> (2:09.6, 1920×1080 30fps, 18.8 MB, narasi Inggris, loudness −18.1 LUFS).
> v1 (21.7 MB) is superseded — it had visible Ken Burns shake and the
> old auth-locked Vercel URL on the end card; do not use it.
> Fresh E2E filmed live: bounty **`b000005`** "Demo: review the Questboard README",
> **1 GNOT** (bukan 5 GNOT seperti draf awal) — Post tx `c68ab52d…31581f`
> (height 1712620) → Claim tx `84a8f4d7…eb2bf` → Submit tx `c25606ac…a0831`
> → Approve tx `1b7867e6…c08a060`; worker `g1ay7…a937vt` 2.68 → **3.46 GNOT**,
> leaderboard 2 completed / 2 GNOT. Build files: `~/workspace/questboard-demo/`
> (frames, audio, make-cards.py, assemble.py). Note: segmen "edges"
> (reject 2x / ClaimExpired) hanya dijelaskan di narasi + kartu teks,
> tidak difilmkan sebagai tx baru. v2 is **not uploaded yet** — Axell uploads it.

Record against the **live Onyx deployment** (gnoweb + web site), not
against local files. Show the real realm page and real transactions.

## 0:00–0:20 — What it is

- "Questboard is a tavern-themed bounty board on Gno.land. Anyone can
  post a bounty, lock GNOT in escrow, and pay a builder on approval."
- Show the web landing page and the gnoweb realm page.

## 0:20–1:00 — Post a bounty

- `gnokey maketx call ... PostBounty -send="1000000ugnot"` — show the
  command and the new bounty on `/bounties` (id `b000005`, reward 1 GNOT).
- Point out the escrow: the reward is locked in the realm, not held by
  anyone.

## 1:00–1:40 — Claim + submit

- A second key claims the bounty, then submits a work link.
- Show the bounty detail page: status Claimed → Submitted.

## 1:40–2:20 — Approve = pay

- The poster approves. Show the worker's balance going up by 1 GNOT
  (2.68 → 3.46 GNOT) and the bounty moving to Completed / the
  leaderboard updating.

## 2:20–2:50 — The edges

- Reject twice → bounty re-opens for a new worker (escrow stays locked).
- `ClaimExpired` on an overdue bounty → poster refunded; on an overdue
  submitted bounty → worker paid.

## 2:50–3:00 — Close

- Repo link, live gnoweb link, and the line: "Built on Gno.land,
  Gnome Tavern Hackathon."
