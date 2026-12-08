import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { fetchBoard, fetchBounties, parseBounties, type BountyDetail, type BountyRow } from '../lib/board';
import { Nav, Footer, BountyCard, BountyDetailCard, EmptyBoard, SkeletonCard } from '../components/Board';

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

export default function Bounties() {
  const [open, setOpen] = useState<BountyDetail[] | null>(null);
  const [done, setDone] = useState<BountyDetail[] | null>(null);
  const [legacyOpen, setLegacyOpen] = useState<BountyRow[] | null>(null);
  const [legacyDone, setLegacyDone] = useState<BountyRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchBounties()
      .then((d) => {
        if (cancelled) return;
        if (d.ok && d.open && d.paid) {
          setOpen(d.open);
          setDone(d.paid);
        } else {
          // Fall back to the Render-text API (cards without task links).
          return Promise.all([fetchBoard('open'), fetchBoard('completed')]).then(([o, c]) => {
            if (cancelled) return;
            if (o.ok && o.lines) setLegacyOpen(parseBounties(o.lines));
            if (c.ok && c.lines) setLegacyDone(parseBounties(c.lines));
            if (!o.ok) setError(o.error || d.error || 'unknown error');
          });
        }
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loading = open === null && legacyOpen === null && !error;

  return (
    <>
      <Head>
        <title>Open Bounties — Questboard</title>
      </Head>
      <div className="min-h-screen tavern-wood">
        <Nav active="bounties" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-amber-50 mb-3">Open Bounties</h1>
          <p className="text-amber-200/75 mb-10 max-w-2xl">
            Live from the realm on Onyx. Each card links to its task page on gnoweb — open it to see the full description, poster, and deadlines.
          </p>

          {loading && (
            <div className="grid md:grid-cols-2 gap-4">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}
          {error && (
            <EmptyBoard note={`Could not load the live board (${error}). Open it directly on gnoweb from the footer below.`} />
          )}
          {open !== null && open.length === 0 && (
            <EmptyBoard note="No open bounties right now — the demo bounty was completed and paid on-chain. Post the next one with gnokey." />
          )}
          {open !== null && open.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              {open.map((b) => (
                <BountyDetailCard key={b.id} b={b} />
              ))}
            </div>
          )}
          {legacyOpen !== null && legacyOpen.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              {legacyOpen.map((b, i) => (
                <BountyCard key={i} b={b} />
              ))}
            </div>
          )}

          <h2 className="font-display text-2xl md:text-3xl font-bold text-amber-50 mt-14 mb-5">✅ Recently completed</h2>
          {done === null && legacyDone === null && !error && (
            <div className="grid md:grid-cols-2 gap-4">
              <SkeletonCard />
            </div>
          )}
          {done !== null && done.length === 0 && <p className="text-amber-200/60 text-sm">Nothing completed yet.</p>}
          {done !== null && done.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              {done.map((b) => (
                <BountyDetailCard key={b.id} b={b} />
              ))}
            </div>
          )}
          {legacyDone !== null && legacyDone.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              {legacyDone.map((b, i) => (
                <BountyCard key={i} b={b} />
              ))}
            </div>
          )}

          <h2 className="font-display text-2xl md:text-3xl font-bold text-amber-50 mt-16 mb-3">🛠 How to work on a bounty</h2>
          <p className="text-amber-200/75 mb-8 max-w-2xl">
            Everything happens on-chain with <code className="text-amber-100 bg-black/30 px-1.5 py-0.5 rounded">gnokey</code>. No account on this website, no wallet connect — your key is your identity.
          </p>
          <div className="grid md:grid-cols-2 gap-5">
            {STEPS.map((s) => (
              <div key={s.n} className="bg-[#241811] border border-amber-800/40 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-amber-500 text-[#1c110a] rounded-full w-9 h-9 flex items-center justify-center shrink-0 font-display font-black">{s.n}</div>
                  <h3 className="text-lg font-bold text-amber-50">{s.title}</h3>
                </div>
                <p className="text-amber-200/75 text-sm leading-relaxed mb-4">{s.text}</p>
                <pre className="bg-black/40 border border-amber-800/40 rounded-xl p-4 text-amber-100 text-xs overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">{s.code}</pre>
              </div>
            ))}
          </div>
          <p className="text-amber-200/60 text-sm mt-6">
            Realm: <code className="text-amber-200/80">{REALM}</code> · Each call costs gas (~0.1 GNOT fee) plus a small storage fee. Claim within 7 days or the bounty expires and the poster is refunded.
          </p>
        </main>
        <Footer />
      </div>
    </>
  );
}
