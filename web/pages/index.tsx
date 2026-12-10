import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { fetchBounties, GNOWEB_URL, type BountyDetail } from '../lib/board';
import { Nav, Footer, BountyDetailCard, EmptyBoard, SkeletonCard, Tilt, Reveal } from '../components/Board';

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="border-t border-amber-500/40 pt-4 transition hover:border-amber-400">
      <div className="font-display text-4xl md:text-5xl font-bold gold-text">{value}</div>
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

const HOW_STEPS = [
  { n: '1', word: 'Post', text: 'Poster creates a bounty and locks GNOT in escrow. Funds cannot move until the work is approved.' },
  { n: '2', word: 'Claim', text: 'A builder claims the bounty, first come first served. One bounty, one worker.' },
  { n: '3', word: 'Submit', text: 'Work lands with a link and a note. The poster reviews it on the detail page.' },
  { n: '4', word: 'Paid', text: 'Approved work releases the escrow instantly. GNOT lands straight in the builder\u2019s wallet.' },
];

/**
 * Sticky scroll section: one viewport tall, four steps. Scrolling through
 * the 400vh container switches the step; the pixel number flickers in
 * and the word slides up, like a display settling on the next step.
 */
function HowItWorksScroll({ topBounty, paidGnot }: { topBounty: BountyDetail | null; paidGnot: number | null }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const p = Math.min(1, Math.max(0, -rect.top / total));
      setStep(Math.min(HOW_STEPS.length - 1, Math.floor(p * HOW_STEPS.length)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const s = HOW_STEPS[step];
  return (
    <div ref={ref} className="relative h-[400vh]">
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-8 md:mb-12">
            <span className="text-amber-500">■</span> Chapter 02 — How it settles
          </p>
          <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-16">
            <div key={s.n} className="pixel-in font-pixel text-amber-500 leading-none text-[5rem] md:text-[11rem] select-none">
              {s.n}
            </div>
            <div key={s.word} className="word-in">
              <h3 className="font-display text-6xl md:text-8xl font-black text-amber-50 leading-none">
                {s.word}
                <span className="text-amber-500">.</span>
              </h3>
              <p className="text-amber-200/75 text-base md:text-lg leading-relaxed max-w-md mt-5">{s.text}</p>
              {/* Small live visual per beat, keyed to the step so it swaps with the word. */}
              <div key={`v${s.n}`} className="word-in mt-6">
                {step === 0 && (
                  <div className="inline-flex max-w-full items-center gap-3 rounded-full border border-amber-500/40 bg-amber-500/10 px-4 py-2.5">
                    <span className="font-space-mono text-xs text-amber-200/60 shrink-0">Top open bounty</span>
                    <span className="font-space-mono text-sm font-bold text-amber-300 truncate">
                      {topBounty ? `${topBounty.title} · ${topBounty.rewardGnot} GNOT` : 'Reward locked in escrow'}
                    </span>
                  </div>
                )}
                {step === 1 && (
                  <p className="font-space-mono text-sm text-amber-100/80">
                    One bounty. One builder. <span className="text-amber-200/50">First come, first served.</span>
                  </p>
                )}
                {step === 2 && (
                  <p className="font-space-mono text-sm text-amber-100/80">
                    <span className="text-amber-400">Submitted</span>
                    <span className="text-amber-200/50"> → Reviewed → </span>
                    <span className="text-emerald-300">Approved</span>
                  </p>
                )}
                {step === 3 && (
                  <p className="font-space-mono text-sm text-amber-100/80">
                    <span className="font-pixel text-amber-400 text-base">{paidGnot !== null ? `${paidGnot} GNOT` : '… GNOT'}</span>{' '}
                    <span className="text-amber-200/50">already paid out, on-chain.</span>
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-12 md:mt-16">
            {HOW_STEPS.map((_, i) => (
              <span key={i} className={`h-1 w-12 rounded-full transition-colors duration-300 ${i === step ? 'bg-amber-500' : i < step ? 'bg-amber-500/50' : 'bg-white/15'}`} />
            ))}
            <span className="font-space-mono text-xs text-amber-200/50 ml-2">
              0{step + 1} / 0{HOW_STEPS.length}
            </span>
            {step === 0 && <span className="font-space-mono text-xs text-amber-200/50 ml-4 animate-bounce">Scroll ↓</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A live open bounty rendered as a dark editorial card. */
function FeaturedBountyCard({ b }: { b: BountyDetail }) {
  return (
    <div className="bg-[#111010] border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/60">
      <div className="flex items-center justify-between gap-3 mb-4">
        <span className="font-space-mono text-xs text-amber-200/60">
          {b.id} · {b.status === 0 ? 'Open' : 'Claimed'}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
          Open
        </span>
      </div>
      <h3 className="font-display text-xl font-bold text-amber-50 leading-snug mb-5">{b.title}</h3>
      <dl className="space-y-2.5 text-sm">
        <div className="flex justify-between gap-4 border-b border-white/5 pb-2.5">
          <dt className="text-amber-200/50">Reward · escrowed</dt>
          <dd className="font-space-mono font-bold text-amber-300">{b.rewardGnot} GNOT</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-white/5 pb-2.5">
          <dt className="text-amber-200/50">Posted by</dt>
          <dd className="font-space-mono text-amber-100/80 truncate">{b.poster.slice(0, 12)}…</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-amber-200/50">Claim by</dt>
          <dd className="font-space-mono text-amber-100/80">{new Date(b.claimDeadline * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</dd>
        </div>
      </dl>
      <Link href={`/bounties/${b.id}`} className="mt-6 flex items-center justify-between rounded-full bg-amber-500 hover:bg-amber-400 text-[#1c110a] font-bold py-3 px-5 transition">
        View this bounty
        <span>→</span>
      </Link>
    </div>
  );
}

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

/** Q logo flanked by hairlines — the recurring chapter divider. */
function QDivider() {
  return (
    <div aria-hidden className="flex items-center gap-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <span className="h-px flex-1 bg-amber-500/25" />
      <img src="/logo.png" alt="" className="h-7 w-7 opacity-70" />
      <span className="h-px flex-1 bg-amber-500/25" />
    </div>
  );
}

const PROBLEMS = [
  { n: '01', word: 'Scattered.', text: 'Bounties live in chats, docs and DMs. Nobody can see them all — and good work never finds its poster.' },
  { n: '02', word: 'Unsecured.', text: 'No escrow means the poster can vanish after delivery. The builder does the work and is left unpaid.' },
  { n: '03', word: 'Trust-based.', text: 'Payment depends on a promise, not a contract. A promise is not a settlement.' },
];

/** Chapter 01 — the problem the board exists to solve. */
function ProblemSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Subtle oversized Q watermark, desktop only. */}
      <img aria-hidden src="/logo.png" alt="" className="pointer-events-none hidden lg:block absolute -right-16 top-1/2 -translate-y-1/2 h-96 w-96 opacity-[0.05]" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <Reveal>
          <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-6">
            <span className="text-amber-500">■</span> Chapter 01 — The problem
          </p>
          <h2 className="font-display font-black text-amber-50 leading-[1.02] text-5xl md:text-7xl max-w-4xl">
            The work gets done.
            <br />
            <span className="text-amber-500">The payment doesn’t follow.</span>
          </h2>
          <p className="text-amber-200/70 text-base md:text-lg leading-relaxed max-w-2xl mt-6">
            Gno.land runs on builders, but its bounties have no home. A task posted in a chat is a task half-lost — and a builder who ships has no guarantee the GNOT ever arrives.
          </p>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-8 md:gap-10 mt-14">
          {PROBLEMS.map((p, i) => (
            <Reveal key={p.n} delay={i * 120}>
              <div className="border-t border-amber-500/40 pt-5">
                <div className="font-pixel text-amber-500 text-lg">{p.n}</div>
                <h3 className="font-display text-2xl font-bold text-amber-50 mt-3">{p.word}</h3>
                <p className="text-amber-200/70 text-sm leading-relaxed mt-2">{p.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Chapter 03 — live proof, read from the same board data as the hero stats. */
function LiveProofBand({ stats }: { stats: { posted: string; completed: string; paid: string; escrowed: string } | null }) {
  const items = [
    { value: stats ? stats.posted : '…', unit: 'bounties', label: 'Posted' },
    { value: stats ? stats.completed : '…', unit: 'bounties', label: 'Completed' },
    { value: stats ? stats.paid : '…', unit: 'GNOT', label: 'Paid out' },
    { value: stats ? stats.escrowed : '…', unit: 'GNOT', label: 'Escrowed' },
  ];
  return (
    <section className="border-y border-amber-500/20 bg-[#141009]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <Reveal>
          <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-3">
            <span className="text-amber-500">■</span> Chapter 03 — Live proof · Onyx testnet
          </p>
          <h2 className="font-display text-4xl md:text-6xl font-black text-amber-50 mb-10">
            The board keeps score<span className="text-amber-500">.</span>
          </h2>
        </Reveal>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {items.map((it, i) => (
            <Reveal key={it.label} delay={i * 100}>
              <div className="border-t border-amber-500/40 pt-4">
                <div className="font-pixel text-amber-400 text-3xl md:text-4xl leading-none break-words">{it.value}</div>
                <div className="font-space-mono text-[11px] tracking-widest uppercase text-amber-200/60 mt-3">
                  {it.unit} · {it.label}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={200}>
          <p className="text-amber-200/60 text-sm mt-10">Read straight from the deployed realm. When the board is empty, it says so.</p>
        </Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  const [stats, setStats] = useState<{ open: string; posted: string; completed: string; paid: string; escrowed: string } | null>(null);
  const [topBounty, setTopBounty] = useState<BountyDetail | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchBounties()
      .then((d) => {
        if (!cancelled && d.ok && d.open && d.stats) {
          setStats({
            open: String(d.open.length),
            posted: String(d.stats.posted),
            completed: String(d.stats.completed),
            paid: String(d.stats.paidGnot),
            escrowed: String(d.stats.escrowedGnot),
          });
          const top = [...d.open].sort((a, b) => b.rewardGnot - a.rewardGnot)[0];
          if (top) setTopBounty(top);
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

        {/* Hero — editorial, left-aligned, giant type */}
        <header className="tavern-glow relative overflow-hidden">
          {/* Ambient drifting glows so the hero feels alive, not flat. */}
          <div aria-hidden className="pointer-events-none absolute -top-24 left-[8%] h-72 w-72 rounded-full bg-amber-500/15 blur-3xl float-slow" />
          <div aria-hidden className="pointer-events-none absolute top-40 right-[6%] h-80 w-80 rounded-full bg-red-500/10 blur-3xl float-slow" style={{ animationDuration: '7s' }} />
          {/* Faint oversized Q mark on the right, desktop only. */}
          <img aria-hidden src="/logo.png" alt="" className="pointer-events-none hidden lg:block absolute right-[6%] top-1/2 -translate-y-1/2 h-72 w-72 opacity-90 float-slow drop-shadow-[0_8px_30px_rgba(0,0,0,0.7)]" style={{ animationDuration: '6s' }} />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 md:pt-28 md:pb-20">
            <Reveal>
              <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-8">
                <span className="text-amber-500">■</span> Live on Onyx Testnet
              </p>
            </Reveal>
            <Reveal delay={100}>
              <h1 className="font-display font-black text-amber-50 leading-[0.95] text-6xl md:text-8xl">
                Post it.
                <br />
                Claim it.
                <br />
                <span className="gold-shimmer">Get paid.</span>
              </h1>
            </Reveal>
            <Reveal delay={200}>
              <p className="text-base md:text-lg text-amber-200/75 max-w-xl mt-7">
                A tavern bounty board on Gno.land. GNOT locked in escrow until the work is approved — no middlemen, no trust needed.
              </p>
            </Reveal>
            <Reveal delay={300}>
              <div className="flex flex-col sm:flex-row gap-3 mt-9">
                <Link href="/bounties" className="bg-amber-500 hover:bg-amber-400 text-[#1c110a] font-bold py-3.5 px-8 rounded-full transition shadow-lg shadow-amber-900/50 hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-amber-500/40 text-center">
                  Browse live bounties →
                </Link>
                <a href="https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white/15 text-amber-50 font-bold py-3.5 px-8 rounded-full transition border border-amber-200/30 hover:-translate-y-0.5 text-center">
                  Open in gnoweb →
                </a>
              </div>
            </Reveal>
            <Reveal delay={400}>
              <div className="grid grid-cols-3 gap-6 max-w-2xl mt-14">
                <StatCard label="Open bounties" value={stats ? stats.open : '…'} sub="waiting for a builder" />
                <StatCard label="Completed" value={stats ? stats.completed : '…'} sub="paid out from escrow" />
                <StatCard label="Total escrowed" value={stats ? `${stats.escrowed} GNOT` : '…'} sub="held by the board realm" />
              </div>
            </Reveal>
          </div>
        </header>

        <QDivider />

        <ProblemSection />

        {/* How it works — sticky scroll, pixel numbers morph 1 → 4 */}
        <HowItWorksScroll topBounty={topBounty} paidGnot={stats ? Number(stats.paid) : null} />

        <LiveProofBand stats={stats} />

        {/* Live board preview */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Reveal>
            <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-4">
              <span className="text-amber-500">■</span> Chapter 04 — Live from the chain
            </p>
            <h2 className="font-display text-4xl md:text-6xl font-black text-amber-50 mb-3">
              Open bounties<span className="text-amber-500">.</span>
            </h2>
            <p className="text-amber-200/70 max-w-2xl mb-10">
              Read straight from the deployed realm on Onyx. No fake numbers — when the board is empty, it says so.
            </p>
          </Reveal>
          <LiveBoard />
          <div className="mt-10">
            <Link href="/bounties" className="inline-block bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 px-8 rounded-full transition shadow-lg shadow-amber-900/40">
              View all bounties →
            </Link>
          </div>
        </section>

        {/* Big statement + live bounty card */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <Reveal>
              <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-6">
                <span className="text-amber-500">■</span> One claim
              </p>
              <h2 className="font-display font-black text-amber-50 leading-[1.02] text-5xl md:text-7xl">
                One bounty.
                <br />
                One builder.
                <br />
                <span className="text-amber-500">One payout.</span>
              </h2>
              <p className="text-amber-200/70 text-base md:text-lg leading-relaxed max-w-md mt-6">
                A live bounty, read from the board right now. One task, one worker, one escrow that only opens on approval.
              </p>
            </Reveal>
            <Reveal delay={150}>{topBounty ? <FeaturedBountyCard b={topBounty} /> : <div className="bg-[#111010] border border-white/10 rounded-2xl p-6 text-amber-200/50 text-sm">Loading the live bounty…</div>}</Reveal>
          </div>
        </section>

        {/* Two ways in */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <Reveal>
              <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-6">
                <span className="text-amber-500">■</span> Two ways in
              </p>
              <h2 className="font-display font-black text-amber-50 leading-[1.02] text-5xl md:text-7xl">
                Post a bounty,
                <br />
                <span className="text-amber-500">or claim one.</span>
              </h2>
              <p className="text-amber-200/70 text-base md:text-lg leading-relaxed max-w-md mt-6">
                Post with GNOT locked in escrow — or pick an open bounty and start building. Either way, the board settles it on-chain.
              </p>
              <div className="inline-flex rounded-full border border-amber-500/40 overflow-hidden mt-8">
                <Link href="/bounties" className="bg-amber-500 hover:bg-amber-400 text-[#1c110a] font-bold py-3 px-6 text-sm transition">
                  Post a bounty
                </Link>
                <Link href="/bounties" className="bg-transparent hover:bg-white/5 text-amber-100 font-bold py-3 px-6 text-sm transition">
                  Claim a bounty
                </Link>
              </div>
              <p className="mt-6">
                <Link href="/bounties" className="font-space-mono text-sm text-amber-300 hover:text-amber-200 underline underline-offset-4">
                  Open the board →
                </Link>
              </p>
            </Reveal>
            <Reveal delay={150}>
              {topBounty ? (
                <div className="bg-[#111010] border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/60">
                  <h3 className="font-display text-xl font-bold text-amber-50 leading-snug mb-5">{topBounty.title}</h3>
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-center">
                      <p className="font-space-mono text-[11px] tracking-widest uppercase text-amber-200/60">Poster</p>
                      <p className="font-space-mono text-sm font-bold text-amber-100 mt-1 truncate">{topBounty.poster.slice(0, 10)}…</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center">
                      <p className="font-space-mono text-[11px] tracking-widest uppercase text-amber-200/60">Builder</p>
                      <p className="font-space-mono text-sm font-bold text-amber-100 mt-1">{topBounty.worker ? `${topBounty.worker.slice(0, 10)}…` : 'Open slot'}</p>
                    </div>
                  </div>
                  <div className="flex justify-between gap-4 text-sm border-b border-white/5 pb-3 mb-3">
                    <span className="text-amber-200/50">Escrowed reward</span>
                    <span className="font-space-mono font-bold text-amber-300">{topBounty.rewardGnot} GNOT</span>
                  </div>
                  <Link href={`/bounties/${topBounty.id}`} className="flex items-center justify-center gap-2 rounded-full bg-amber-500 hover:bg-amber-400 text-[#1c110a] font-bold py-3 px-5 transition">
                    Claim this bounty →
                  </Link>
                  <div className="flex justify-between mt-5 font-space-mono text-[11px] tracking-widest uppercase text-amber-200/40">
                    <span className="text-amber-400">Post</span>
                    <span className="text-amber-400">Claim</span>
                    <span>Submit</span>
                    <span>Approve</span>
                  </div>
                </div>
              ) : (
                <div className="bg-[#111010] border border-white/10 rounded-2xl p-6 text-amber-200/50 text-sm">Loading the live bounty…</div>
              )}
            </Reveal>
          </div>
        </section>

        <QDivider />

        {/* CTA — three mac-style terminal windows, one per step */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <Reveal>
            <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-4">
              <span className="text-amber-500">■</span> Deploy
            </p>
            <h2 className="font-display text-4xl md:text-6xl font-black text-amber-50 mb-3">
              Ready to start<span className="text-amber-500">.</span>
            </h2>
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
