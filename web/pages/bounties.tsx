import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import { fetchBoard, fetchBounties, parseBounties, type BountyDetail, type BountyRow } from '../lib/board';
import { Nav, Footer, BountyCard, BountyDetailCard, EmptyBoard, SkeletonCard, Pager, paginate, Reveal } from '../components/Board';
import PostBountyForm from '../components/PostBountyForm';

const REALM = 'gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board';

const STEPS = [
  {
    n: 1,
    title: 'Get testnet GNOT',
    text: 'You need a little GNOT for gas. Get it free from the faucet, then set up a gnokey key.',
    code: '# Free testnet GNOT\nhttps://faucet.gno.land',
  },
  {
    n: 2,
    title: 'Claim the bounty',
    text: 'Claim it with gnokey (use the bounty ID on the card, e.g. b000002). The poster cannot claim their own bounty.',
    code: 'gnokey maketx call -pkgpath "gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" \\\n  -func Claim -args b000002 -remote https://rpc.onyx.testnets.gno.land:443 \\\n  -chainid onyx-1 -gas-fee 100000ugnot -gas-wanted 20000000 <your-key>',
  },
  {
    n: 3,
    title: 'Do the work, then submit',
    text: 'Finish the task, then submit your proof link (GitHub PR, file, post) before the claim deadline.',
    code: 'gnokey maketx call -pkgpath "gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" \\\n  -func SubmitWork -args b000002 -args https://github.com/.../pull/1 \\\n  -args "What I did" -remote https://rpc.onyx.testnets.gno.land:443 \\\n  -chainid onyx-1 -gas-fee 100000ugnot -gas-wanted 20000000 <your-key>',
  },
  {
    n: 4,
    title: 'Get paid on approval',
    text: 'The poster reviews and approves. The escrow pays your reward automatically — no invoice, no waiting on anyone.',
    code: '# The poster runs:\n#   Approve b000002\n# You receive the full reward in GNOT.',
  },
];

type SortKey = 'newest' | 'reward' | 'ending';

function filterAndSort(list: BountyDetail[], query: string, sort: SortKey): BountyDetail[] {
  const q = query.trim().toLowerCase();
  let out = list;
  if (q) {
    out = out.filter((b) => `${b.title} ${b.description} ${b.id}`.toLowerCase().includes(q));
  }
  const sorted = [...out];
  if (sort === 'reward') sorted.sort((a, b2) => b2.rewardGnot - a.rewardGnot);
  else if (sort === 'ending') sorted.sort((a, b2) => a.claimDeadline - b2.claimDeadline);
  else sorted.sort((a, b2) => (a.id < b2.id ? 1 : -1)); // newest first (zero-padded IDs)
  return sorted;
}

export default function Bounties() {
  const [open, setOpen] = useState<BountyDetail[] | null>(null);
  const [inProgress, setInProgress] = useState<BountyDetail[] | null>(null);
  const [done, setDone] = useState<BountyDetail[] | null>(null);
  const [legacyOpen, setLegacyOpen] = useState<BountyRow[] | null>(null);
  const [legacyDone, setLegacyDone] = useState<BountyRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('newest');
  const [openPage, setOpenPage] = useState(1);
  const [progPage, setProgPage] = useState(1);
  const [donePage, setDonePage] = useState(1);

  // New search/sort starts back at page 1.
  useEffect(() => {
    setOpenPage(1);
    setProgPage(1);
    setDonePage(1);
  }, [query, sort]);

  const load = useCallback(() => {
    fetchBounties()
      .then((d) => {
        if (d.ok && d.open && d.paid) {
          setOpen(d.open);
          setInProgress(d.inProgress ?? []);
          setDone(d.paid);
          setError(null);
        } else {
          // Fall back to the Render-text API (cards without task links).
          return Promise.all([fetchBoard('open'), fetchBoard('completed')]).then(([o, c]) => {
            if (o.ok && o.lines) setLegacyOpen(parseBounties(o.lines));
            if (c.ok && c.lines) setLegacyDone(parseBounties(c.lines));
            if (!o.ok) setError(o.error || d.error || 'unknown error');
          });
        }
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 60000); // auto-refresh every minute
    return () => clearInterval(t);
  }, [load]);

  const openShown = useMemo(() => (open ? filterAndSort(open, query, sort) : null), [open, query, sort]);
  const inProgressShown = useMemo(
    () => (inProgress ? filterAndSort(inProgress, query, sort) : null),
    [inProgress, query, sort],
  );
  const doneShown = useMemo(() => (done ? filterAndSort(done, query, sort) : null), [done, query, sort]);
  const legacyOpenShown = useMemo(
    () =>
      legacyOpen
        ? legacyOpen.filter((b) => !query.trim() || `${b.title} ${b.reward}`.toLowerCase().includes(query.trim().toLowerCase()))
        : null,
    [legacyOpen, query],
  );

  const loading = open === null && legacyOpen === null && !error;

  return (
    <>
      <Head>
        <title>Open Bounties — Questboard</title>
      </Head>
      <div className="min-h-screen tavern-wood">
        <Nav active="bounties" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-4">
            <span className="text-amber-500">■</span> Live from the chain
          </p>
          <h1 className="font-display text-5xl md:text-6xl font-black text-amber-50 mb-3">
            Open bounties<span className="text-amber-500">.</span>
          </h1>
          <p className="text-amber-200/75 mb-8 max-w-2xl">
            Live from the realm on Onyx. Each card links to its task page — open it to see the full description, poster, and deadlines, and claim it with your Adena wallet.
          </p>

          <PostBountyForm onPosted={load} />

          {/* Search + sort */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bounties — e.g. README, docs, design…"
              className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-amber-100 placeholder:text-amber-200/40 focus:outline-none focus:border-amber-500/60 transition"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-amber-100 focus:outline-none focus:border-amber-500/60 transition"
            >
              <option value="newest">Sort: Newest</option>
              <option value="reward">Sort: Highest reward</option>
              <option value="ending">Sort: Ending soonest</option>
            </select>
            <button onClick={load} className="text-sm font-bold bg-black/40 border border-white/10 text-amber-200 hover:text-amber-100 hover:border-amber-500/50 px-4 py-2.5 rounded-xl transition duration-300">
              ↻ Refresh
            </button>
          </div>

          {loading && (
            <div className="grid md:grid-cols-2 gap-4">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}
          {error && (
            <EmptyBoard note={`Could not load the live board (${error}). Open it directly on gnoweb from the footer below.`} />
          )}
          {openShown !== null && openShown.length === 0 && (
            <EmptyBoard note={query ? `No bounties match "${query}".` : 'No open bounties right now — the demo bounty was completed and paid on-chain. Post the next one above.'} />
          )}
          {openShown !== null && openShown.length > 0 && (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                {paginate(openShown, openPage).map((b, i) => (
                  <Reveal key={b.id} delay={(i % 10) * 60} className="h-full">
                    <BountyDetailCard b={b} />
                  </Reveal>
                ))}
              </div>
              <Pager page={openPage} total={openShown.length} onPage={setOpenPage} />
            </>
          )}
          {legacyOpenShown !== null && legacyOpenShown.length > 0 && (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                {paginate(legacyOpenShown, openPage).map((b, i) => (
                  <BountyCard key={i} b={b} />
                ))}
              </div>
              <Pager page={openPage} total={legacyOpenShown.length} onPage={setOpenPage} />
            </>
          )}

          <p className="font-space-mono text-xs tracking-widest text-amber-500 mt-14 mb-3">
            <span className="text-amber-500">■</span> Being worked on
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-black text-amber-50 mb-2">
            In progress<span className="text-amber-500">.</span>
          </h2>
          <p className="text-amber-200/60 text-sm mb-6">Claimed or submitted — a builder is on it right now.</p>
          {inProgress === null && !error && (
            <div className="grid md:grid-cols-2 gap-4">
              <SkeletonCard />
            </div>
          )}
          {inProgressShown !== null && inProgressShown.length === 0 && (
            <p className="text-amber-200/60 text-sm">{query ? `No in-progress bounties match "${query}".` : 'Nothing being worked on right now — claim an open bounty above.'}</p>
          )}
          {inProgressShown !== null && inProgressShown.length > 0 && (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                {paginate(inProgressShown, progPage).map((b, i) => (
                  <Reveal key={b.id} delay={(i % 10) * 60} className="h-full">
                    <BountyDetailCard b={b} />
                  </Reveal>
                ))}
              </div>
              <Pager page={progPage} total={inProgressShown.length} onPage={setProgPage} />
            </>
          )}

          <p className="font-space-mono text-xs tracking-widest text-amber-500 mt-14 mb-3">
            <span className="text-amber-500">■</span> Paid out
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-black text-amber-50 mb-6">
            Recently completed<span className="text-amber-500">.</span>
          </h2>
          {done === null && legacyDone === null && !error && (
            <div className="grid md:grid-cols-2 gap-4">
              <SkeletonCard />
            </div>
          )}
          {doneShown !== null && doneShown.length === 0 && <p className="text-amber-200/60 text-sm">{query ? `No completed bounties match "${query}".` : 'Nothing completed yet.'}</p>}
          {doneShown !== null && doneShown.length > 0 && (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                {paginate(doneShown, donePage).map((b, i) => (
                  <Reveal key={b.id} delay={(i % 10) * 60} className="h-full">
                    <BountyDetailCard b={b} />
                  </Reveal>
                ))}
              </div>
              <Pager page={donePage} total={doneShown.length} onPage={setDonePage} />
            </>
          )}
          {legacyDone !== null && legacyDone.length > 0 && (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                {paginate(legacyDone, donePage).map((b, i) => (
                  <BountyCard key={i} b={b} />
                ))}
              </div>
              <Pager page={donePage} total={legacyDone.length} onPage={setDonePage} />
            </>
          )}

          <p className="font-space-mono text-xs tracking-widest text-amber-500 mt-16 mb-3">
            <span className="text-amber-500">■</span> Terminal
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-black text-amber-50 mb-3">
            How to work on a bounty<span className="text-amber-500">.</span>
          </h2>
          <p className="text-amber-200/75 mb-8 max-w-2xl">
            Fastest way: connect Adena in the top bar and claim, submit, or approve right on the bounty page. Prefer the terminal? Everything also works with <code className="text-amber-100 bg-black/30 px-1.5 py-0.5 rounded">gnokey</code>:
          </p>
          <div className="grid md:grid-cols-2 gap-5">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={(i % 4) * 90} className="h-full">
                <div className="bg-[#111010] border border-white/10 rounded-2xl p-6 h-full hover:border-amber-500/50 transition duration-300">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-amber-500 text-[#1c110a] rounded-full w-9 h-9 flex items-center justify-center shrink-0 font-pixel text-[10px]">{s.n}</div>
                    <h3 className="text-lg font-bold text-amber-50">{s.title}</h3>
                  </div>
                  <p className="text-amber-200/75 text-sm leading-relaxed mb-4">{s.text}</p>
                  <pre className="bg-[#0d1117] border border-white/10 rounded-xl p-4 text-amber-100 text-xs overflow-x-auto whitespace-pre-wrap break-all leading-relaxed font-space-mono">{s.code}</pre>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="text-amber-200/60 text-sm mt-6 font-space-mono">
            Realm: <code className="text-amber-200/80 break-all">{REALM}</code> · Each call costs gas (~0.1 GNOT fee) plus a small storage fee. Claim within 7 days or the bounty expires and the poster is refunded.
          </p>
        </main>
        <Footer />
      </div>
    </>
  );
}
