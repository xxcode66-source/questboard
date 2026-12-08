# Questboard Web Frontend

Next.js 14 web frontend for the Questboard bounty board on Gno.land
(Onyx testnet). Live at https://questboard-eight-sepia.vercel.app.

## What it does

- Live bounty board: open / in-progress / completed sections with
  search, sort (newest, highest reward, ending soonest), auto-refresh
  every 60 s, and pagination (10 per page).
- Bounty detail pages with a Post → Claim → Submit → Paid timeline,
  live countdown, and rejection reasons.
- Wallet actions via the Adena extension (Onyx testnet): post a bounty
  (with one-tap templates), claim, submit work, approve & pay, reject,
  cancel (poster), give up (worker), and expire overdue bounties.
- Public builder profiles (`/profile/<address>`) with posted /
  completed / earned / paid-out stats and per-section pagination,
  plus a leaderboard.
- Share to X on every bounty card; editorial dark theme (near-black
  `#0d0b09`, gold accent, Cinzel headlines, Space Mono labels, Press
  Start 2P pixel numbers, self-hosted latin woff2) with the Q logo.
- Mobile verified: no horizontal overflow at 390 px.

## Setup

```bash
cd web
npm install
npm run dev   # http://localhost:3000
```

**No environment config is needed.** The network, RPC URL, and realm
paths are hardcoded in `web/lib/board.ts` and `web/lib/adena.ts`.
`web/.env.local.example` is legacy — nothing in the code reads
`NEXT_PUBLIC_*` variables, so copying it has no effect. (If the site
ever needs per-environment config, wire those files first.)

## Build & deploy

```bash
npm run build
npm start
```

Pushing to `main` auto-deploys the site on Vercel. Note this is a
server-rendered Next.js app (API routes under `pages/api/` fetch the
chain server-side because gnoweb sends no CORS headers) — it is not a
static export, so it needs a Node server or Vercel, not plain file
hosting.

## Project structure

```
web/
├── pages/
│   ├── _app.tsx            # App wrapper + WalletProvider
│   ├── index.tsx           # Homepage (editorial hero + 6-bounty preview + sticky-scroll How It Works + statement sections + terminal CTA)
│   ├── bounties.tsx        # Board: search/sort/sections/post form
│   ├── bounties/[id].tsx   # Bounty detail + wallet actions
│   ├── leaderboard.tsx     # Builder leaderboard
│   ├── profile.tsx         # Own profile / address lookup
│   ├── profile/[addr].tsx  # Public profile
│   └── api/
│       ├── board.ts        # Server-side gnoweb Render fetch
│       ├── bounties.ts     # Server-side vm/qeval list + single
│       └── profile.ts      # Server-side GetProfile + working-on
├── components/
│   ├── Board.tsx           # Nav, cards, leaderboard table, pager
│   ├── Wallet.tsx          # Adena connect button + chip
│   ├── PostBountyForm.tsx  # Post form + templates
│   └── ProfileView.tsx     # Shared profile sections
├── lib/
│   ├── board.ts            # Realm constants, parsers, fetchers
│   └── adena.ts            # Adena wallet (connect, callBoard)
├── styles/globals.css      # Tailwind + editorial theme + motion helpers (reveal, pixel-in, word-in, page-in, tilt, shimmer)
├── public/
│   ├── logo.png            # Q logo
│   └── favicon.ico
├── .env.local.example      # Legacy, unused (see Setup)
├── package.json
├── next.config.js
├── tailwind.config.js
└── tsconfig.json
```

## How the data flows

- `/api/bounties` calls the Onyx RPC `vm/qeval` (`GetStats`,
  `ListOpen`, `ListByStatus`, `GetBounty`) and parses the Go-syntax
  dump into JSON. `/api/board` fetches gnoweb's Render output as a
  fallback (mainly for the leaderboard text).
- Wallet actions go through `callBoard()` in `lib/adena.ts`: one
  `/vm.m_call` message per action via Adena's `DoContract`, with
  `max_deposit 100000000ugnot` (a cap, not a charge) and gas fee
  100,000 ugnot. Post uses 30,000,000 gas-wanted; other actions
  20,000,000.
- The site never holds funds and never sees a private key.

## Connected smart contract

- **Escrow package**: `gno.land/p/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/escrow`
- **Board realm**: `gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board`
- **Testnet**: Onyx (`onyx-1`)
- **RPC**: https://rpc.onyx.testnets.gno.land:443

View on gnoweb:
https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board

## Technologies

- **Next.js 14** — React framework
- **TypeScript** — type safety
- **Tailwind CSS** — styling
- **Adena wallet** (`@adena-wallet/sdk` API, used via the injected
  `window.adena` — no npm dependency)
- **Vercel** — deployment

## License

MIT License — see LICENSE in the repository root.
