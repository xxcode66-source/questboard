import React, { useEffect, useState } from 'react';
import Head from 'next/head';

const GNOWEB_URL = 'https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board';

export default function Bounties() {
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Same-origin API route: it fetches the realm from gnoweb
    // server-side (gnoweb sends no CORS headers, so a direct browser
    // fetch would be blocked) and returns clean text lines.
    fetch('/api/board?view=open')
      .then((r) => r.json())
      .then((d: { ok: boolean; text?: string; error?: string }) => {
        if (!cancelled) {
          if (d.ok && d.text) setText(d.text);
          else setError(d.error || 'unknown error');
        }
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Head>
        <title>Open Bounties — Questboard</title>
      </Head>
      <main className="min-h-screen bg-gradient-to-br from-amber-900 via-orange-800 to-red-900">
        <nav className="bg-black/50 border-b border-amber-700">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <a href="/" className="text-2xl font-bold text-amber-100">🍺 Questboard</a>
            <a href="/leaderboard" className="text-amber-100 text-sm">Leaderboard →</a>
          </div>
        </nav>
        <section className="max-w-7xl mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold text-amber-50 mb-4">Open Bounties</h1>
          <p className="text-amber-200 mb-8">
            Live from the realm at <code className="text-amber-100">gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board</code>.
            Post, claim, and approve bounties with <code className="text-amber-100">gnokey</code> — see the README for the exact commands.
          </p>
          {text === null && !error && <p className="text-amber-200">Loading live board…</p>}
          {error && (
            <div className="bg-amber-900/50 border border-amber-700 rounded-lg p-6 text-amber-200">
              <p className="font-bold text-amber-50 mb-2">Could not load the live board ({error}).</p>
              <p>
                The realm may not be deployed yet, or the browser blocked the request.
                Open it directly:{' '}
                <a className="underline text-amber-100" href={`${GNOWEB_URL}:open`} target="_blank" rel="noopener noreferrer">
                  {GNOWEB_URL}:open
                </a>
              </p>
            </div>
          )}
          {text && (
            <pre className="bg-black/40 border border-amber-700 rounded-lg p-6 text-amber-100 text-sm whitespace-pre-wrap overflow-x-auto">{text}</pre>
          )}
          <p className="text-amber-200 mt-8">
            <a className="underline text-amber-100" href={GNOWEB_URL} target="_blank" rel="noopener noreferrer">Open in gnoweb →</a>
            {' · '}
            <a className="underline text-amber-100" href="https://github.com/xxcode66-source/questboard" target="_blank" rel="noopener noreferrer">Source on GitHub →</a>
          </p>
        </section>
      </main>
    </>
  );
}
