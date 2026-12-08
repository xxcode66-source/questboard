import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { fetchBoard, parseBounties, type BountyRow } from '../lib/board';
import { Nav, Footer, BountyCard, EmptyBoard, SkeletonCard } from '../components/Board';

export default function Bounties() {
  const [open, setOpen] = useState<BountyRow[] | null>(null);
  const [done, setDone] = useState<BountyRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchBoard('open'), fetchBoard('completed')])
      .then(([o, c]) => {
        if (cancelled) return;
        if (o.ok && o.lines) setOpen(parseBounties(o.lines));
        if (c.ok && c.lines) setDone(parseBounties(c.lines));
        if (!o.ok) setError(o.error || 'unknown error');
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loading = open === null && !error;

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
            Live from the realm on Onyx. Post, claim, and approve bounties with <code className="text-amber-100 bg-black/30 px-1.5 py-0.5 rounded">gnokey</code> — see the README for the exact commands.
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
              {open.map((b, i) => (
                <BountyCard key={i} b={b} />
              ))}
            </div>
          )}

          <h2 className="font-display text-2xl md:text-3xl font-bold text-amber-50 mt-14 mb-5">✅ Recently completed</h2>
          {done === null && !error && (
            <div className="grid md:grid-cols-2 gap-4">
              <SkeletonCard />
            </div>
          )}
          {done !== null && done.length === 0 && (
            <p className="text-amber-200/60 text-sm">Nothing completed yet.</p>
          )}
          {done !== null && done.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              {done.map((b, i) => (
                <BountyCard key={i} b={b} />
              ))}
            </div>
          )}
        </main>
        <Footer />
      </div>
    </>
  );
}
