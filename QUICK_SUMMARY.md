# Questboard — Quick summary (verified 2026-12-08)

Tavern-themed bounty board on Gno.land (Gnome Tavern Hackathon).

## What is here

- `p/questboard/escrow/` — pure escrow state machine (`escrow.gno`)
  + `escrow_test.gno` — **15 tests, all passing** (Gno v1.8.1).
- `r/questboard/board/` — board realm (`board.gno`, Gno v1.8 API)
  + `board_test.gno` — **13 tests, all passing** (Gno v1.8.1).
- `web/` — Next.js 14: editorial homepage (giant left-aligned hero,
  live 6-bounty preview, sticky-scroll How It Works with pixel numbers,
  live-bounty statement sections, 3-terminal CTA), `/bounties`
  (search/sort/pagination + post form), `/bounties/[id]` (detail +
  Adena wallet actions), `/leaderboard`, `/profile` + `/profile/[addr]`.
  Live chain reads via server-side `/api/*` (vm/qeval), gnoweb Render
  as fallback. `npm run build` passes with full type + lint checks.
  Live on Vercel: https://questboard-eight-sepia.vercel.app.
- `scripts/` — `deploy.sh`, `deploy-docker.sh`, `deploy.py`,
  `deploy-interactive.ps1` (gnokey only, never a private key),
  `demo.sh` (tests + web build + live gnoweb check, no keys).
- `docs/` — `DECISIONS.md`, `SUBMISSION.md`, `DEMO_SCRIPT.md`.
- `p/nt/`, `p/onbloc/` — vendored gnolang/gno nt packages for offline
  `gno test` only; see `p/nt/README.md`. Not deployed, not our code.

## What was fixed (2026-12-08)

The original code did not compile under Gno v1.8.1 at all: it used the
removed `std` package, `gno.land/p/avl`, a `require` directive that
v1.8 rejects, and `gnomod.toml` with `gno = "1.0"` (only `"0.9"` is
supported). The board was rewritten to the v1.8 API
(`cur.Previous()`, RealmSend banker, `unsafe.OriginSend()` +
`IsUserCall` guard, `nt/avl/v0`, sanitized `Render()`), and the bugs
found by reading were fixed: wrong error on expired claim deadlines,
dead reject-max-2 release path, tag-validation error mix-up, missing
`ClaimExpired`, denom assumed from `balance[0]`, coins sent before
state was saved, `Release` from Submitted, profile read creating
reputation entries, and the README's tags example not matching the
function signature (tags are now a comma-separated string).

## What is done (2026-12-08, after the rewrite)

- **Live Onyx deployment** — ✅ DONE ~18:15 WIB: escrow tx
  `2504CBE2F338D3FF72AEBCB7573B271A6F3D87F615AE534319CB6D8C44932C79`
  (height 1710826) + board tx
  `E46E246B1FB21655652FCACFAB839F860079C9C34432C4A29B98B8B991C09073`
  (height 1710828), paths address-scoped under
  `g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs`. E2E live terbukti:
  bounty b000001 Post → Claim → Submit → Approve → Paid 1 GNOT.
  Gnoweb subpath pakai titik dua (`:open`, bukan `/open`).
- **Real bounties + first real payout** — ✅ DONE ~20:42–21:00 WIB:
  5 real bounties posted (b000006–b000010, 5–10 GNOT, claim by
  22 Dec); b000010 OG banner claimed + submitted by a real builder
  and approved/paid 5 GNOT. Board: 10 posted, 3 completed, 7 GNOT
  paid, 38 GNOT escrowed, 7 open.
- **Web features** — ✅ DONE: Adena wallet actions (post/claim/submit/
  approve/reject/cancel/release/expire), profiles + leaderboard,
  pagination 10/page, wallet session survives refresh/nav, mobile
  390px no overflow (commit 37f54eb).
- **Demo video** — ✅ RECORDED v2 8 Des ~20:37 WIB
  (`questboard-demo-video-v2.mp4`, 2:09.6, 1920×1080 30fps,
  18.8 MB, shake fixed). ⏳ NOT UPLOADED yet.
- **Push ke GitHub** — ✅ DONE: `xxcode66-source/questboard`,
  `main`, latest commit 37f54eb (mobile fix + docs cleanup).

## What is NOT done yet

- **Upload demo video v2** — Axell uploads it.
- **DoraHacks submit** — deadline 2026-12-18 08:00 WIB; checklist in
  `docs/SUBMISSION.md`.
- **Telegram notifier** — watcher script ready; needs Axell to create
  the bot + channel and save the token/chat-id.
