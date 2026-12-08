# Questboard Website Setup

Static Next.js 14 site in `web/`. No environment variables are needed:
the gnoweb URL is hardcoded in the pages.

## Local

```bash
cd web
npm install
npm run dev    # http://localhost:3000
npm run build  # production build; must pass with full type + lint checks
```

## Vercel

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

- `/` — landing page (no hardcoded stats; links to the live board)
- `/bounties` — open bounties, read live from gnoweb
  (`https://gnoweb.onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board:open`)
- `/leaderboard` — leaderboard, read live from gnoweb

If the realm is not deployed yet, `/bounties` and `/leaderboard` show
an honest error with a link to gnoweb instead of fake data.
