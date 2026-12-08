import type { NextApiRequest, NextApiResponse } from 'next';

// Server-side proxy for the live realm on gnoweb.
//
// Why a proxy instead of fetching gnoweb from the browser? gnoweb does
// not send CORS headers, so a browser fetch from the deployed site is
// blocked. Server-to-server fetch has no CORS, so the API route fetches
// the realm's Render output and returns it as clean text lines.
//
// Gnoweb URL syntax: Render args go after a colon, not a slash —
// /r/<realm>:open calls Render("open"). A "/open" suffix would look
// for a package named <realm>/open and 404.

const GNOWEB_URL =
  'https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board';

const VIEWS = new Set(['', 'open', 'completed', 'leaderboard', 'help']);

function isView(v: string): boolean {
  return VIEWS.has(v) || /^bounty\/b\d+$/.test(v) || /^profile\/g1[0-9a-z]+$/.test(v);
}

function extractRealmText(html: string): string {
  // The realm's own Render output lives in <md-renderer id="main-content">.
  // Everything outside it is gnoweb chrome (nav, footer, network info).
  const m = html.match(/<md-renderer[^>]*id="main-content"[^>]*>([\s\S]*?)<\/md-renderer>/);
  const inner = m ? m[1] : html;
  return inner
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n');
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const view = typeof req.query.view === 'string' ? req.query.view : '';
  if (!isView(view)) {
    res.status(400).json({ ok: false, error: `unknown view: ${view}` });
    return;
  }
  const url = view ? `${GNOWEB_URL}:${view}` : GNOWEB_URL;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'text/html' } });
    if (!r.ok) {
      res.status(502).json({ ok: false, error: `gnoweb returned ${r.status}` });
      return;
    }
    const text = extractRealmText(await r.text());
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    res.status(200).json({ ok: true, view, text, lines: text.split('\n') });
  } catch (e) {
    res.status(502).json({ ok: false, error: e instanceof Error ? e.message : 'fetch failed' });
  } finally {
    clearTimeout(timer);
  }
}
