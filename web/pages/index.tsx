import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { fetchBounties, type BountyDetail } from '../lib/board';
import { Nav, Footer, BountyDetailCard, EmptyBoard, SkeletonCard, Tilt } from '../components/Board';

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-black/30 border border-amber-700/40 rounded-2xl px-6 py-5 backdrop-blur-sm">
      <div className="font-display text-3xl md:text-4xl font-bold gold-text">{value}</div>
      <div className="text-sm font-semibold text-amber-100 mt-1">{label}</div>
      <div className="text-xs text-amber-200/60">{sub}</div>
    </div>
  );
}

function LiveBoard() {
  const [bounties, setBounties] = useState<BountyDetail[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchBounties()
      .then((d) => {
        if (!cancelled) {
          if (d.ok && d.open) setBounties(d.open);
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
    <div className="max-w-7xl mx-auto">
      {bounties === null && !error && (
        <div className="grid md:grid-cols-2 gap-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}
      {error && (
        <EmptyBoard note={`Could not load the live board (${error}). Open it directly on gnoweb from the footer below.`} />
      )}
      {bounties !== null && bounties.length === 0 && (
        <EmptyBoard note="No open bounties right now — the demo bounty was completed and paid on-chain. Post the next one with gnokey." />
      )}
      {bounties !== null && bounties.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          {bounties.slice(0, 6).map((b) => (
            <Tilt key={b.id}>
              <BountyDetailCard b={b} />
            </Tilt>
          ))}
        </div>
      )}
    </div>
  );
}

const FEATURES = [
  { icon: '📝', title: 'Post Bounties', text: 'Post tasks with GNOT payment. Payment held in escrow until work is approved.' },
  { icon: '🎯', title: 'Claim & Build', text: 'Builders claim bounties, complete work, submit links and notes.' },
  { icon: '✅', title: 'Approve & Pay', text: 'Posters review and approve work. Workers get paid from escrow instantly.' },
  { icon: '💰', title: 'Reputation', text: 'On-chain reputation cards track bounties posted, completed, and earnings.' },
  { icon: '🔒', title: 'Secure Escrow', text: 'Escrow pattern prevents rug pulls. Funds released only on approval.' },
  { icon: '🎪', title: 'Tavern Theme', text: 'Polished UI with leaderboard, stats, and tavern-themed aesthetics.' },
];

const STEPS = [
  { n: 1, title: 'Post a Task', text: 'Poster creates a bounty and sends GNOT payment. Funds held in escrow.' },
  { n: 2, title: 'Builder Claims', text: 'Builder claims the bounty and starts working on it.' },
  { n: 3, title: 'Submit Work', text: 'Builder submits work with GitHub link or other proof of completion.' },
  { n: 4, title: 'Approve & Pay', text: 'Poster approves work. Builder gets paid from escrow instantly.' },
];

export default function Home() {
  const [stats, setStats] = useState<{ open: string; completed: string; escrowed: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchBounties()
      .then((d) => {
        if (!cancelled && d.ok && d.open && d.stats) {
          setStats({
            open: String(d.open.length),
            completed: String(d.stats.completed),
            escrowed: `${d.stats.escrowedGnot} GNOT`,
          });
        }
      })
      .catch(() => {
        // Stats are a bonus; the page works without them.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Head>
        <title>Questboard - Tavern Bounty Board on Gno.land</title>
        <meta name="description" content="A tavern-themed bounty board on Gno.land where tasks are posted with payment held in secure escrow." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen tavern-wood">
        <Nav />

        {/* Hero */}
        <header className="tavern-glow">
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 text-center">
            {/* Spinning 3D GNOT coins flanking the hero on wide screens. */}
            <div className="hidden lg:block absolute left-10 top-24 coin-scene" aria-hidden="true">
              <div className="coin-3d relative h-24 w-24">
                <div className="coin-face font-display text-5xl font-black text-[#1c110a]">G</div>
                <div className="coin-face coin-back font-display text-sm font-bold tracking-widest text-[#1c110a]">GNOT</div>
              </div>
            </div>
            <div className="hidden lg:block absolute right-10 top-24 coin-scene" aria-hidden="true">
              <div className="coin-3d relative h-24 w-24" style={{ animationDelay: '-3.5s' }}>
                <div className="coin-face font-display text-5xl font-black text-[#1c110a]">G</div>
                <div className="coin-face coin-back font-display text-sm font-bold tracking-widest text-[#1c110a]">GNOT</div>
              </div>
            </div>
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-amber-300 bg-black/30 border border-amber-600/40 rounded-full px-4 py-1.5 mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              Live on Onyx Testnet
            </p>
            <h1 className="font-display text-6xl md:text-7xl font-black tracking-wide text-amber-50 mb-4 flex items-center justify-center gap-4">
              <img src="/logo.png" alt="Questboard logo" className="float-slow h-16 w-16 md:h-20 md:w-20 drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]" />
              <span className="gold-text">Questboard</span>
            </h1>
            <p className="text-xl md:text-2xl text-amber-100/90 mb-3">A tavern-themed bounty board on-chain</p>
            <p className="text-base md:text-lg text-amber-200/75 max-w-2xl mx-auto mb-9">
              Post tasks with GNOT payment. Builders claim them. Payment held in secure escrow until work is approved.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
              <a href="/bounties" className="bg-amber-500 hover:bg-amber-400 text-[#1c110a] font-bold py-3.5 px-8 rounded-full transition shadow-lg shadow-amber-900/50 hover:-translate-y-0.5">
                Browse live bounties →
              </a>
              <a href="https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white/15 text-amber-50 font-bold py-3.5 px-8 rounded-full transition border border-amber-200/30">
                Open in gnoweb →
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
              <StatCard label="Open bounties" value={stats ? stats.open : '…'} sub="waiting for a builder" />
              <StatCard label="Completed" value={stats ? stats.completed : '…'} sub="paid out from escrow" />
              <StatCard label="Total escrowed" value={stats ? stats.escrowed : '…'} sub="held by the board realm" />
            </div>
          </div>
        </header>

        {/* Live board preview */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-amber-50 mb-2 text-center">🎯 Open Bounties — live from the chain</h2>
          <p className="text-amber-200/70 text-center max-w-2xl mx-auto mb-8">
            Read straight from the deployed realm on Onyx. No fake numbers — when the board is empty, it says so.
          </p>
          <LiveBoard />
          <div className="text-center mt-8">
            <a href="/bounties" className="inline-block bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 px-8 rounded-full transition shadow-lg shadow-amber-900/40">
              View all bounties →
            </a>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-amber-50 mb-10 text-center">What the tavern offers</h2>
            <div className="grid md:grid-cols-3 gap-5">
              {FEATURES.map((f) => (
                <Tilt key={f.title}>
                  <div className="bg-[#241811] border border-amber-800/40 rounded-2xl p-6 shadow-lg shadow-black/30 hover:border-amber-500/60 hover:-translate-y-1 transition h-full">
                    <div className="text-4xl mb-4">{f.icon}</div>
                    <h3 className="font-display text-xl font-bold text-amber-50 mb-2">{f.title}</h3>
                    <p className="text-amber-200/75 text-sm leading-relaxed">{f.text}</p>
                  </div>
                </Tilt>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-amber-50 mb-10 text-center">How It Works</h2>
          <div className="grid md:grid-cols-2 gap-5 max-w-4xl mx-auto">
            {STEPS.map((s) => (
              <div key={s.n} className="flex gap-5 items-start bg-black/25 border border-amber-800/30 rounded-2xl p-6">
                <div className="bg-amber-500 text-[#1c110a] rounded-full w-11 h-11 flex items-center justify-center shrink-0 font-display font-black text-lg">{s.n}</div>
                <div>
                  <h3 className="text-lg font-bold text-amber-50 mb-1">{s.title}</h3>
                  <p className="text-amber-200/75 text-sm leading-relaxed">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-amber-50 mb-4">Ready to Start?</h2>
          <p className="text-lg text-amber-200/75 mb-8">Deploy to Gno.land Onyx testnet in minutes</p>
          <div className="bg-black/40 border border-amber-800/40 rounded-2xl p-6 max-w-2xl mx-auto backdrop-blur-sm mb-8 text-left">
            <pre className="text-amber-100 text-sm overflow-x-auto leading-relaxed">
{`# Get testnet GNOT
Visit https://faucet.gno.land

# Deploy (namespace defaults to your address)
bash scripts/deploy.sh mykey onyx-1 \\
  "https://rpc.onyx.testnets.gno.land:443"

# View on gnoweb
https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board`}
            </pre>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="https://github.com/xxcode66-source/questboard" target="_blank" rel="noopener noreferrer" className="bg-amber-500 hover:bg-amber-400 text-[#1c110a] font-bold py-3 px-8 rounded-full transition shadow-lg shadow-amber-900/50">
              View on GitHub
            </a>
            <a href="https://docs.gno.land" target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white/15 text-amber-50 font-bold py-3 px-8 rounded-full transition border border-amber-200/30">
              Gno.land Docs
            </a>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
}
