import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { fetchBoard, parseLeaderboard, type LeaderRow } from '../lib/board';
import { Nav, Footer, EmptyBoard, LeaderboardTable, Pager, paginate } from '../components/Board';

export default function Leaderboard() {
  const [rows, setRows] = useState<LeaderRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    fetchBoard('leaderboard')
      .then((d) => {
        if (!cancelled) {
          if (d.ok && d.lines) setRows(parseLeaderboard(d.lines));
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
        <title>Leaderboard — Questboard</title>
      </Head>
      <div className="min-h-screen tavern-wood">
        <Nav active="leaderboard" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-4">
            <span className="text-amber-500">■</span> Ranked on-chain
          </p>
          <h1 className="font-display text-5xl md:text-6xl font-black text-amber-50 mb-3">
            Leaderboard<span className="text-amber-500">.</span>
          </h1>
          <p className="text-amber-200/75 mb-10 max-w-2xl">
            Ranked by completed bounties and total GNOT earned, from on-chain reputation.
          </p>

          {rows === null && !error && (
            <div className="bg-[#111010] border border-white/10 rounded-2xl p-6 animate-pulse">
              <div className="h-5 w-2/3 bg-white/10 rounded mb-4" />
              <div className="h-5 w-1/2 bg-white/5 rounded mb-4" />
              <div className="h-5 w-3/5 bg-white/5 rounded" />
            </div>
          )}
          {error && (
            <EmptyBoard note={`Could not load the live leaderboard (${error}). Open it directly on gnoweb from the footer below.`} />
          )}
          {rows !== null && rows.length === 0 && (
            <EmptyBoard note="No builders on the board yet — complete a bounty to take the top spot." />
          )}
          {rows !== null && rows.length > 0 && (
            <>
              <LeaderboardTable rows={paginate(rows, page)} />
              <Pager page={page} total={rows.length} onPage={setPage} />
            </>
          )}
        </main>
        <Footer />
      </div>
    </>
  );
}
