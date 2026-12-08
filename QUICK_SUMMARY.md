# Questboard — Quick summary (verified 2026-12-08)

Tavern-themed bounty board on Gno.land (Gnome Tavern Hackathon).

## What is here

- `p/questboard/escrow/` — pure escrow state machine (`escrow.gno`)
  + `escrow_test.gno` — **15 tests, all passing** (Gno v1.8.1).
- `r/questboard/board/` — board realm (`board.gno`, Gno v1.8 API)
  + `board_test.gno` — **13 tests, all passing** (Gno v1.8.1).
- `web/` — Next.js 14 landing + `/bounties` + `/leaderboard` (live
  gnoweb reads). `npm run build` passes with full type + lint checks.
- `scripts/` — `deploy.sh`, `deploy.py`, `deploy-interactive.ps1`
  (gnokey only, never a private key), `demo.sh` (tests + web build +
  live gnoweb check, no keys).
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

## What is NOT done yet

- **Live Onyx deployment** — ✅ DONE 8 Des ~18:15 WIB: escrow tx
  `2504CBE2F338D3FF72AEBCB7573B271A6F3D87F615AE534319CB6D8C44932C79`
  (height 1710826) + board tx
  `E46E246B1FB21655652FCACFAB839F860079C9C34432C4A29B98B8B991C09073`
  (height 1710828), paths address-scoped under
  `g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs`. E2E live terbukti:
  bounty b000001 Post → Claim → Submit → Approve → Paid 1 GNOT.
  Gnoweb subpath pakai titik dua (`:open`, bukan `/open`).
- **Demo video** — script in `docs/DEMO_SCRIPT.md`.
- **DoraHacks submit** — deadline 2026-12-18 08:00 WIB; checklist in
  `docs/SUBMISSION.md`.
- **Push ke GitHub** — belum, nunggu perintah + token Axell.
