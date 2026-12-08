# Questboard Website Setup

Server-rendered Next.js 14 site in `web/` (API routes fetch the chain
server-side because gnoweb sends no CORS headers). No environment
variables are needed: the network, RPC URL, and realm paths are
hardcoded in `web/lib/board.ts` and `web/lib/adena.ts`.

## Local

```bash
cd web
npm install
npm run dev    # http://localhost:3000
npm run build  # production build; must pass with full type + lint checks
```

## Vercel

Live deployment: https://questboard-eight-sepia.vercel.app
(auto-deploys from `main`).

Connect the repo at https://vercel.com (project root = repo root).
The root `vercel.json` already handles the layout:

- Build command: `npm --prefix web run build`
- Output directory: `web/.next`
- Framework: Next.js

No Root Directory override is needed. (The old `VERCEL_FIX.md` note
about a fix commit `fd87040` and a `web/.env.local` was wrong — neither
existed in the repo — and has been removed. The real fix was the root
`vercel.json` above plus removing the TypeScript/ESLint ignore flags
from `web/next.config.js`.)

## Pages

- `/` — editorial landing page: giant left-aligned hero ("Post it. /
  Claim it. / Get paid."), live 6-bounty preview, sticky-scroll How It
  Works with pixel numbers, live-bounty statement sections, 3-terminal
  CTA — no hardcoded numbers
- `/bounties` — open / in-progress / completed, read live from the
  realm via server-side `/api/bounties` (vm/qeval); search, sort,
  pagination, post form
- `/bounties/[id]` — bounty detail + timeline + Adena wallet actions
- `/leaderboard` — leaderboard, read live from the realm
- `/profile`, `/profile/[addr]` — builder profiles (own + public)

If the realm is not deployed yet, the pages show an honest error with
a link to gnoweb instead of fake data.
