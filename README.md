# 🍺 Questboard

A tavern-themed bounty board on **Gno.land** — post a bounty, lock GNOT in
escrow, claim it, submit work, and get paid on approval. Built for the
**Gnome Tavern Hackathon** (Gno.land, hosted on DoraHacks).

- **Realm (live target):** `gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board` on Onyx testnet —
  https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board
- **Escrow package:** `gno.land/p/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/escrow`
- **Web (landing + live board pages):** `web/` (Next.js 14, server-rendered with API routes)
- **Hackathon:** submit by **2026-12-18 08:00 WIB** (01:00 UTC) — see
  `docs/SUBMISSION.md`

## Status (verified, 2026-12-08)

| Check | Result |
|---|---|
| `gno test ./p/questboard/escrow/` | **15/15 PASS** (Gno v1.8.1) |
| `gno test ./r/questboard/board/` | **13/13 PASS** (Gno v1.8.1) |
| `gno fmt -diff` | clean |
| `gno lint` | clean |
| Web `npm run build` | **PASS**, 11 routes: `/`, `/bounties`, `/bounties/[id]`, `/leaderboard`, `/profile`, `/profile/[addr]`, `/api/board`, `/api/bounties`, `/api/profile`, `/404`, `/_app` |
| Live Onyx deployment | **✅ LIVE** — see below |
| Website (Vercel) | **✅ LIVE** — https://questboard-eight-sepia.vercel.app/ |

28 tests total. No claim in this repo is made without a test or a build
behind it.

## Live deployment (Onyx testnet, chain `onyx-1`)

Deployed **2026-12-08 ~18:15 WIB** from key `questboard`
(`g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs`, 300 GNOT funded):

- **Realm:** `gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board`
  — https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board
  — deploy tx `E46E246B1FB21655652FCACFAB839F860079C9C34432C4A29B98B8B991C09073`
  (height 1710828, gas used 40,048,753)
- **Escrow package:** `gno.land/p/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/escrow`
  — deploy tx `2504CBE2F338D3FF72AEBCB7573B271A6F3D87F615AE534319CB6D8C44932C79`
  (height 1710826, gas used 23,509,326)

Paths are address-scoped: on Gno.land you can only deploy under your
own address (or a GNS name you own). The original `gno.land/p/questboard/...`
paths were rejected on-chain (`is not authorized to deploy packages to
namespace 'questboard'`), so the modules were moved under the deployer
address — the same convention every other Gnome Tavern project uses.

**Website:** https://questboard-eight-sepia.vercel.app/ — live board with search/sort,
per-bounty detail pages, live claim countdowns, and Adena wallet actions
(connect in the top bar, then post, claim, submit, approve/reject from the
site; gnokey commands still work as an alternative). The homepage is an
editorial dark design (near-black `#0d0b09`, gold accent, giant left-aligned
Cinzel type, Space Mono `■` labels, pixel numbers in Press Start 2P):
hero "Post it. / Claim it. / Get paid." with a floating Q logo and minimal
top-border stats, a live 6-bounty preview (2-column grid, mouse-tilt cards),
a sticky-scroll How It Works section (400vh; pixel numbers flicker through
1 Post. 2 Claim. 3 Submit. 4 Paid. with progress bars + a 0x/04 counter),
"One bounty. One builder. One payout." and "Post a bounty, or claim one."
sections (each with a live bounty card), and a 3-terminal-Mac CTA. The old
6-card features grid and the 2×2 How It Works are gone; the spinning 3D
GNOT coins were removed 2026-12-08. Every card has a Share to X link, the board has an
"In progress" section for claimed/submitted bounties, the post form offers
one-tap templates (Design / Docs / Audit / Video), and the detail page
exposes the remaining actions: Cancel (poster, open bounty), Release
(worker gives up a claimed bounty), and Expire (anyone settles an overdue
bounty — refund poster, or pay worker if already submitted). Rejection
reasons are shown on the detail page. Telegram notifications are prepared but not live yet (watcher script
ready; needs a bot token + channel to go live).
Builder profiles: anyone can post a bounty (permissionless — PostBounty
only checks valid input + exactly one ugnot coin, no allowlist), so every
address has a public profile at `/profile/<g1-address>` (stats: posted,
completed, earned, paid out; sections: Working on now, Posted bounties,
Completed work) plus a `/profile` page for the connected wallet with an
address lookup. Leaderboard builders link to their profiles. Every list is paginated at
10 per page (open / in-progress / completed on the board page, the three
sections on profile pages, and the leaderboard); the board API now reads
up to 50 bounties per status from the chain so later pages have data.
The homepage still shows a 6-bounty preview with a View-all link.
Wallet sessions survive refresh + navigation (fix 8 Dec ~21:25 WIB):
nav links were plain `<a>` tags, so every click reloaded the whole page
and wiped the in-memory address, and the one-shot restore on load ran
before the Adena extension had injected `window.adena` (never retried).
Fixed with Next.js `<Link>` client-side routing + `waitForAdena` polling
(up to 5s) + retried silent `GetAccount` restore.

**End-to-end test on-chain (verified on gnoweb):** bounty `b000001`
("Demo: perbaiki typo di README", 1 GNOT) went Post → Claim → Submit →
Approve → **Paid**. The bounty page shows Status: Paid, the worker
(`g1ay7sa7rzmzm22uxnl8hjwwk04rv29n0va937vt`, a throwaway test key)
received the 1 GNOT, and the leaderboard lists them. Gas used is
~19–21M for PostBounty (use `-gas-wanted 25000000` — 20M fails
simulation), ~20M for other calls, 23.5M for the escrow deploy and
40M for the board deploy (the deploy script uses 30M/60M gas-wanted).

**Gnoweb URL syntax:** Render args go after a **colon**, not a slash:
`/r/<realm>:open`, `/r/<realm>:leaderboard`, `/r/<realm>:bounty/b000001`.
A `/open` suffix looks for a package named `<realm>/open` and 404s.
The `/api/board` fallback fetches the colon form.

## How it works

```
PostBounty (pay ≥ 1,000,000 ugnot) → Claim → SubmitWork (https link)
  → Approve (worker paid from escrow) | Reject (max 2x, then bounty re-opens)
  → Cancel (Open only, poster refunded) | Release (worker gives up a Claim)
  → ClaimExpired (overdue Open/Claimed → refund poster;
                  overdue Submitted → pay worker, approval by silence)
```

- Title 3–80 chars, description ≤ 1000 chars, reward ≥ 1,000,000 ugnot
  (1 GNOT), tags max 5, each `^[a-z0-9-]{1,16}$`, deadlines 1–365 days.
- Bounty IDs are zero-padded (`b000001`) so AVL iteration stays in
  numeric order.
- Money: `PostBounty` takes exactly one ugnot coin via
  `unsafe.OriginSend()`, guarded by `cur.Previous().IsUserCall()`.
  Payouts use a RealmSend banker, state is updated before coins move,
  and balances are read with `GetCoin(addr, denom)`.
- `Render()` sanitizes all user text (`sanitize.InlineText` / `Block`);
  read functions return value copies, never pointers into realm state.

## Repo layout

```
p/questboard/escrow/   escrow state machine (pure package) + 15 tests
r/questboard/board/    board realm (Gno v1.8 API) + 13 tests
web/                   Next.js 14: board, detail, profiles, leaderboard
                       (live chain reads via server-side /api/* qeval)
scripts/               deploy.sh / deploy.py / deploy-interactive.ps1 / deploy-docker.sh / demo.sh
docs/                  DECISIONS.md, SUBMISSION.md, DEMO_SCRIPT.md
p/nt/ p/onbloc/        vendored gnolang/gno nt packages — see p/nt/README.md
                       (offline `gno test` only, never deployed)
gnowork.toml           workspace file so gno resolves the local escrow package
```

## Quickstart — test locally

```bash
# Install Gno (Go 1.23+ + gno v1.8.1 via the official installer)
# https://docs.gno.land — then:
export GNOROOT=/path/to/gno-src   # the gno binary needs this
gno test ./p/questboard/escrow/ ./r/questboard/board/
gno fmt -diff ./p/questboard/escrow/ ./r/questboard/board/
cd web && npm install && npm run build
bash scripts/demo.sh   # tests + web build + live gnoweb check, no keys needed
```

## Deploy to Onyx testnet

```bash
gnokey add mykey            # then fund it at https://faucet.gno.land
bash scripts/deploy.sh mykey
# Deploying with a different key? Pass your own address as $4:
#   bash scripts/deploy.sh mykey onyx-1 https://rpc.onyx.testnets.gno.land:443 <your-address>
```

Deploy order matters: escrow first, then board. The scripts never ask
for a private key — gnokey signs from its own keystore and prompts for
the key password itself. Never paste a private key into a script or chat.

## Use it (gnokey)

```bash
# Post (tags are comma-separated; -send is exactly one ugnot coin)
gnokey maketx call -pkgpath="gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" -func="PostBounty" \
  -args "Fix the docs" -args "Update the README" \
  -args "docs,beginner" -args "7" -args "14" \
  -send="5000000ugnot" mykey

gnokey maketx call -pkgpath="gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" -func="Claim" -args "b000001" mykey
gnokey maketx call -pkgpath="gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" -func="SubmitWork" \
  -args "b000001" -args "https://github.com/example/pr/1" -args "Done!" mykey
gnokey maketx call -pkgpath="gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" -func="Approve" -args "b000001" mykey
gnokey maketx call -pkgpath="gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" -func="ClaimExpired" -args "b000001" mykey
```

Full command list: open the realm's `/help` page on gnoweb.

## Web

```bash
cd web && npm install && npm run dev   # or npm run build
```

Vercel: the root `vercel.json` builds from `web/` (`npm --prefix web run
build`, output `web/.next`), so the project root directory stays the
repo root. Live at https://questboard-eight-sepia.vercel.app (auto-deploys
from `main`). The pages read the live realm server-side through
`/api/bounties` and `/api/profile` (vm/qeval), with `/api/board`
(gnoweb Render) as fallback, and show an honest error if the realm is
not deployed yet or the request is blocked — no hardcoded numbers
anywhere.

## Hackathon submission

See `docs/SUBMISSION.md` (checklist + what is still missing: demo-video
upload + DoraHacks submit) and `docs/DEMO_SCRIPT.md`.
