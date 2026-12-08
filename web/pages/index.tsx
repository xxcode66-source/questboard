import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { fetchBounties, GNOWEB_URL, type BountyDetail } from '../lib/board';
import { Nav, Footer, BountyDetailCard, EmptyBoard, SkeletonCard, Tilt, Reveal } from '../components/Board';

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-black/30 border border-amber-700/40 rounded-2xl px-6 py-5 backdrop-blur-sm transition hover:-translate-y-1 hover:border-amber-500/60 hover:shadow-lg hover:shadow-amber-900/30">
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

const TERMINALS: { title: string; comment: string; lines: { text: string; href?: string }[] }[] = [
  {
    title: '~/questboard — faucet',
    comment: '# Get testnet GNOT',
    lines: [{ text: 'https://faucet.gno.land', href: 'https://faucet.gno.land' }],
  },
  {
    title: '~/questboard — deploy',
    comment: "# Deploy · namespace defaults to the live deployment's address",
    lines: [{ text: 'bash scripts/deploy.sh mykey onyx-1 \\' }, { text: '"https://rpc.onyx.testnets.gno.land:443"' }],
  },
  {
    title: '~/questboard — gnoweb',
    comment: '# View on gnoweb',
    lines: [{ text: 'https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board', href: GNOWEB_URL }],
  },
];

function TerminalCard({ t }: { t: (typeof TERMINALS)[number] }) {
  return (
    <div className="group text-left rounded-xl overflow-hidden border border-white/10 bg-[#0d1117]/95 shadow-2xl shadow-black/50 hover:-translate-y-1 hover:border-amber-500/50 transition h-full">
      <div className="flex items-center gap-2 bg-white/5 px-4 py-2.5 border-b border-white/10">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-2 font-mono text-[11px] text-white/40 truncate">{t.title}</span>
      </div>
      <div className="p-4 font-mono text-[13px] leading-relaxed">
        <p className="text-zinc-500">{t.comment}</p>
        {t.lines.map((l) =>
          l.href ? (
            <a key={l.text} href={l.href} target="_blank" rel="noopener noreferrer" className="block text-emerald-300 hover:underline break-all">
              {l.text}
            </a>
          ) : (
            <p key={l.text} className="text-white/85 break-all">
              {l.text}
            </p>
          )
        )}
      </div>
    </div>
  );
}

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
        <header className="tavern-glow relative overflow-hidden">
          {/* Ambient drifting glows so the hero feels alive, not flat. */}
          <div aria-hidden className="pointer-events-none absolute -top-24 left-[8%] h-72 w-72 rounded-full bg-amber-500/20 blur-3xl float-slow" />
          <div aria-hidden className="pointer-events-none absolute top-40 right-[6%] h-80 w-80 rounded-full bg-red-500/15 blur-3xl float-slow" style={{ animationDuration: '7s' }} />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 text-center">
            <Reveal>
              <p className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-amber-300 bg-black/30 border border-amber-600/40 rounded-full px-4 py-1.5 mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                Live on Onyx Testnet
              </p>
            </Reveal>
            <Reveal delay={100}>
              <h1 className="font-display text-5xl md:text-7xl font-black tracking-wide text-amber-50 mb-4 flex items-center justify-center gap-4">
                <img src="/logo.png" alt="Questboard logo" className="float-slow h-12 w-12 md:h-20 md:w-20 drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]" />
                <span className="gold-shimmer">Questboard</span>
              </h1>
            </Reveal>
            <Reveal delay={200}>
              <p className="text-xl md:text-2xl text-amber-100/90 mb-3">A tavern-themed bounty board on-chain</p>
              <p className="text-base md:text-lg text-amber-200/75 max-w-2xl mx-auto mb-9">
                Post tasks with GNOT payment. Builders claim them. Payment held in secure escrow until work is approved.
              </p>
            </Reveal>
            <Reveal delay={300}>
              <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
                <Link href="/bounties" className="bg-amber-500 hover:bg-amber-400 text-[#1c110a] font-bold py-3.5 px-8 rounded-full transition shadow-lg shadow-amber-900/50 hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-amber-500/40">
                  Browse live bounties →
                </Link>
                <a href="https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white/15 text-amber-50 font-bold py-3.5 px-8 rounded-full transition border border-amber-200/30 hover:-translate-y-0.5">
                  Open in gnoweb →
                </a>
              </div>
            </Reveal>
            <Reveal delay={400}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
                <StatCard label="Open bounties" value={stats ? stats.open : '…'} sub="waiting for a builder" />
                <StatCard label="Completed" value={stats ? stats.completed : '…'} sub="paid out from escrow" />
                <StatCard label="Total escrowed" value={stats ? stats.escrowed : '…'} sub="held by the board realm" />
              </div>
            </Reveal>
            <Reveal delay={500}>
              <a href="#features" className="inline-flex flex-col items-center gap-1 mt-10 text-xs font-semibold tracking-widest uppercase text-amber-200/50 hover:text-amber-200 transition">
                Scroll for live bounties
                <span className="animate-bounce text-base leading-none">↓</span>
              </a>
            </Reveal>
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
            <Link href="/bounties" className="inline-block bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 px-8 rounded-full transition shadow-lg shadow-amber-900/40">
              View all bounties →
            </Link>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <p className="text-center text-xs font-bold tracking-[0.25em] uppercase text-amber-400/80 mb-3">Why Questboard</p>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-amber-50 mb-10 text-center">What the tavern offers</h2>
            </Reveal>
            <div className="grid md:grid-cols-3 gap-5">
              {FEATURES.map((f, i) => (
                <Reveal key={f.title} delay={i * 90}>
                  <Tilt>
                    <div className="group relative overflow-hidden bg-[#241811] border border-amber-800/40 rounded-2xl p-6 shadow-lg shadow-black/30 hover:border-amber-400/70 hover:-translate-y-1.5 hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)] transition h-full">
                      {/* Sheen sweep on hover */}
                      <span aria-hidden className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-amber-200/10 to-transparent" />
                      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/25 to-red-500/15 ring-1 ring-amber-500/30 text-2xl shadow-[0_0_20px_rgba(245,158,11,0.15)] group-hover:shadow-[0_0_28px_rgba(245,158,11,0.35)] transition">
                        {f.icon}
                      </div>
                      <h3 className="font-display text-xl font-bold text-amber-50 mb-2">{f.title}</h3>
                      <p className="text-amber-200/75 text-sm leading-relaxed">{f.text}</p>
                    </div>
                  </Tilt>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* How it works — animated flow, step 1 → 4 */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Reveal>
            <p className="text-center text-xs font-bold tracking-[0.25em] uppercase text-amber-400/80 mb-3">The flow</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-amber-50 mb-2 text-center">How It Works</h2>
            <p className="text-amber-200/70 text-center max-w-xl mx-auto mb-10">
              From post to paid — four steps, one escrow, zero middlemen.
            </p>
          </Reveal>
          <div className="relative max-w-5xl mx-auto">
            {/* Connector line + traveling dot: horizontal on desktop … */}
            <div aria-hidden className="hidden md:block absolute top-[50px] left-[12.5%] right-[12.5%] h-0.5 bg-amber-800/40">
              <span className="flow-dot-x absolute top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,0.9)]" />
            </div>
            {/* … vertical on phones, running through the badges. */}
            <div aria-hidden className="md:hidden absolute left-[46px] top-10 bottom-10 w-0.5 bg-amber-800/40">
              <span className="flow-dot-y absolute left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,0.9)]" />
            </div>
            <div className="relative grid md:grid-cols-4 gap-5">
              {STEPS.map((s, i) => (
                <Reveal key={s.n} delay={i * 150}>
                  <div className="flex md:flex-col gap-5 md:gap-0 items-start md:items-center md:text-center bg-[#1c110a] border border-amber-800/30 rounded-2xl p-6 h-full hover:border-amber-500/60 hover:-translate-y-1 transition">
                    <div
                      className="pulse-ring relative z-10 bg-amber-500 text-[#1c110a] rounded-full w-11 h-11 md:w-[52px] md:h-[52px] flex items-center justify-center shrink-0 font-display font-black text-lg"
                      style={{ animationDelay: `${i * 0.6}s` }}
                    >
                      {s.n}
                    </div>
                    <div className="md:mt-4">
                      <h3 className="text-lg font-bold text-amber-50 mb-1">{s.title}</h3>
                      <p className="text-amber-200/75 text-sm leading-relaxed">{s.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA — three mac-style terminal windows, one per step */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <Reveal>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-amber-50 mb-4">Ready to Start?</h2>
            <p className="text-lg text-amber-200/75 mb-10">Deploy to Gno.land Onyx testnet in minutes</p>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto text-left mb-10">
            {TERMINALS.map((t, i) => (
              <Reveal key={t.title} delay={i * 120}>
                <TerminalCard t={t} />
              </Reveal>
            ))}
          </div>
          <Reveal delay={200}>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="https://github.com/xxcode66-source/questboard" target="_blank" rel="noopener noreferrer" className="bg-amber-500 hover:bg-amber-400 text-[#1c110a] font-bold py-3 px-8 rounded-full transition shadow-lg shadow-amber-900/50">
                View on GitHub
              </a>
              <a href="https://docs.gno.land" target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white/15 text-amber-50 font-bold py-3 px-8 rounded-full transition border border-amber-200/30">
                Gno.land Docs
              </a>
            </div>
          </Reveal>
        </section>

        <Footer />
      </div>
    </>
  );
}
