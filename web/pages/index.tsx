import React, { useEffect, useState } from 'react';
import Head from 'next/head';

const GNOWEB_URL =
  'https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board';

// Live open bounties, read from the deployed realm via the same-origin
// /api/board route (it fetches gnoweb server-side, because gnoweb
// sends no CORS headers for a direct browser fetch).
function LiveBoard() {
  const [lines, setLines] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/board?view=open')
      .then((r) => r.json())
      .then((d: { ok: boolean; lines?: string[]; error?: string }) => {
        if (!cancelled) {
          if (d.ok && d.lines) setLines(d.lines);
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

  const bounties = (lines || []).filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  const empty = lines !== null && bounties.length === 0;

  return (
    <div className="bg-black/40 border border-amber-700 rounded-lg p-6 max-w-2xl mx-auto mb-8 text-left">
      <h3 className="text-xl font-bold text-amber-50 mb-4">🎯 Open Bounties — live from the chain</h3>
      {lines === null && !error && <p className="text-amber-200">Loading live board…</p>}
      {error && (
        <p className="text-amber-200">
          Could not load the live board ({error}). Open it directly on{' '}
          <a className="underline text-amber-100" href={`${GNOWEB_URL}:open`} target="_blank" rel="noopener noreferrer">
            gnoweb →
          </a>
        </p>
      )}
      {empty && <p className="text-amber-200">No open bounties right now — the demo bounty was completed and paid. Post the next one with gnokey.</p>}
      {bounties.length > 0 && (
        <ul className="space-y-2">
          {bounties.slice(0, 5).map((b, i) => (
            <li key={i} className="text-amber-100">🍺 {b}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Head>
        <title>Questboard - Tavern Bounty Board on Gno.land</title>
        <meta name="description" content="A tavern-themed bounty board on Gno.land where tasks are posted with payment held in secure escrow." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-amber-900 via-orange-800 to-red-900">
        {/* Navigation */}
        <nav className="bg-black/50 backdrop-blur-md border-b border-amber-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="text-3xl">🍺</span>
              <h1 className="text-2xl font-bold text-amber-100">Questboard</h1>
            </div>
            <div className="text-amber-100 text-sm">Gno.land Testnet · Onyx</div>
            <div className="flex gap-4 text-sm">
              <a href="/bounties" className="text-amber-100 hover:text-white">Bounties</a>
              <a href="/leaderboard" className="text-amber-100 hover:text-white">Leaderboard</a>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-amber-50 mb-4">🎪 Questboard</h1>
          <p className="text-xl md:text-2xl text-amber-100 mb-8">
            A tavern-themed bounty board on-chain
          </p>
          <p className="text-lg text-amber-200 max-w-2xl mx-auto mb-8">
            Post tasks with GNOT payment. Builders claim them. Payment held in secure escrow until work is approved.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#features" className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-8 rounded-lg transition">
              Learn More
            </a>
            <a href="https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" target="_blank" rel="noopener noreferrer" className="bg-amber-700 hover:bg-amber-800 text-white font-bold py-3 px-8 rounded-lg transition">
              Go to gnoweb →
            </a>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="bg-black/30 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-4xl font-bold text-amber-50 mb-12 text-center">Features</h2>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="bg-amber-900/50 border border-amber-700 rounded-lg p-6 backdrop-blur-sm">
                <div className="text-4xl mb-4">📝</div>
                <h3 className="text-xl font-bold text-amber-50 mb-2">Post Bounties</h3>
                <p className="text-amber-200">
                  Post tasks with GNOT payment. Payment held in escrow until work is approved.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="bg-amber-900/50 border border-amber-700 rounded-lg p-6 backdrop-blur-sm">
                <div className="text-4xl mb-4">🎯</div>
                <h3 className="text-xl font-bold text-amber-50 mb-2">Claim & Build</h3>
                <p className="text-amber-200">
                  Builders claim bounties, complete work, submit links and notes.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="bg-amber-900/50 border border-amber-700 rounded-lg p-6 backdrop-blur-sm">
                <div className="text-4xl mb-4">✅</div>
                <h3 className="text-xl font-bold text-amber-50 mb-2">Approve & Pay</h3>
                <p className="text-amber-200">
                  Posters review and approve work. Workers get paid from escrow instantly.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="bg-amber-900/50 border border-amber-700 rounded-lg p-6 backdrop-blur-sm">
                <div className="text-4xl mb-4">💰</div>
                <h3 className="text-xl font-bold text-amber-50 mb-2">Reputation</h3>
                <p className="text-amber-200">
                  On-chain reputation cards track bounties posted, completed, and earnings.
                </p>
              </div>

              {/* Feature 5 */}
              <div className="bg-amber-900/50 border border-amber-700 rounded-lg p-6 backdrop-blur-sm">
                <div className="text-4xl mb-4">🔒</div>
                <h3 className="text-xl font-bold text-amber-50 mb-2">Secure Escrow</h3>
                <p className="text-amber-200">
                  Escrow pattern prevents rug pulls. Funds released only on approval.
                </p>
              </div>

              {/* Feature 6 */}
              <div className="bg-amber-900/50 border border-amber-700 rounded-lg p-6 backdrop-blur-sm">
                <div className="text-4xl mb-4">🎪</div>
                <h3 className="text-xl font-bold text-amber-50 mb-2">Tavern Theme</h3>
                <p className="text-amber-200">
                  Polished UI with leaderboard, stats, and tavern-themed aesthetics.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-4xl font-bold text-amber-50 mb-12 text-center">How It Works</h2>

          <div className="space-y-8">
            <div className="flex gap-6 items-start">
              <div className="bg-amber-600 rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 font-bold text-white">1</div>
              <div>
                <h3 className="text-2xl font-bold text-amber-50 mb-2">Post a Task</h3>
                <p className="text-amber-200">Poster creates a bounty and sends GNOT payment. Funds held in escrow.</p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="bg-amber-600 rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 font-bold text-white">2</div>
              <div>
                <h3 className="text-2xl font-bold text-amber-50 mb-2">Builder Claims</h3>
                <p className="text-amber-200">Builder claims the bounty and starts working on it.</p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="bg-amber-600 rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 font-bold text-white">3</div>
              <div>
                <h3 className="text-2xl font-bold text-amber-50 mb-2">Submit Work</h3>
                <p className="text-amber-200">Builder submits work with GitHub link or other proof of completion.</p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="bg-amber-600 rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 font-bold text-white">4</div>
              <div>
                <h3 className="text-2xl font-bold text-amber-50 mb-2">Approve & Pay</h3>
                <p className="text-amber-200">Poster approves work. Builder gets paid from escrow instantly.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Live Status */}
        <section className="bg-black/30 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-4xl font-bold text-amber-50 mb-6 text-center">Live on Onyx Testnet</h2>
            <p className="text-amber-200 text-center max-w-2xl mx-auto mb-8">
              Bounties, escrow, and reputation live on-chain at{' '}
              <code className="text-amber-100">gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board</code>.
              The board below reads that realm directly — the demo bounty
              was already completed and paid on-chain.
            </p>
            <LiveBoard />
            <div className="text-center">
              <a href="/bounties" className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-8 rounded-lg transition inline-block">
                View live bounties →
              </a>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-4xl font-bold text-amber-50 mb-6">Ready to Start?</h2>
          <p className="text-xl text-amber-200 mb-8">Deploy to Gno.land Onyx testnet in minutes</p>

          <div className="bg-amber-900/50 border border-amber-700 rounded-lg p-8 max-w-2xl mx-auto backdrop-blur-sm mb-8">
            <pre className="text-left text-amber-100 text-sm overflow-x-auto">
{`# Get testnet GNOT
Visit https://faucet.gno.land

# Deploy (namespace defaults to your address)
bash scripts/deploy.sh mykey onyx-1 \\
  "https://rpc.onyx.testnets.gno.land:443"

# View on gnoweb
https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board`}
            </pre>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="https://github.com/xxcode66-source/questboard" target="_blank" rel="noopener noreferrer" className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-8 rounded-lg transition">
              View on GitHub
            </a>
            <a href="https://docs.gno.land" target="_blank" rel="noopener noreferrer" className="bg-amber-700 hover:bg-amber-800 text-white font-bold py-3 px-8 rounded-lg transition">
              Gno.land Docs
            </a>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-black/50 border-t border-amber-700 py-8 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-amber-300">
            <p>Built with 🍺 on Gno.land • Gnome Tavern Hackathon 2026</p>
            <p className="text-sm text-amber-400 mt-2">© 2026 Questboard • MIT License</p>
          </div>
        </footer>
      </main>
    </>
  );
}
