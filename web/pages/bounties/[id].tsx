import React, { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { fetchBounty, formatDeadline, formatRemaining, shortAddr, type BountyDetail } from '../../lib/board';
import { callBoard, REALM_PATH, txUrl } from '../../lib/adena';
import { Nav, Footer, useNow } from '../../components/Board';
import { useWallet } from '../../components/Wallet';
import { GNOWEB_URL } from '../../lib/board';

const STATUS_LABEL = ['Open', 'Claimed', 'Submitted', 'Paid', 'Cancelled', 'Expired'];

function TxStatus({ hashHex, error }: { hashHex: string | null; error: string | null }) {
  if (error) {
    return <p className="mt-3 text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">❌ {error}</p>;
  }
  if (hashHex) {
    return (
      <p className="mt-3 text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-3">
        ✅ Transaction sent.{' '}
        <a href={txUrl(hashHex)} target="_blank" rel="noopener noreferrer" className="underline font-mono text-xs break-all">
          {hashHex}
        </a>
        <br />
        <span className="text-emerald-200/70 text-xs">It can take a few seconds to appear on-chain — refresh the page in a moment.</span>
      </p>
    );
  }
  return null;
}

export default function BountyDetailPage() {
  const router = useRouter();
  const id = typeof router.query.id === 'string' ? router.query.id : '';
  const now = useNow();
  const { address, connect } = useWallet();
  const [b, setB] = useState<BountyDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [txError, setTxError] = useState<string | null>(null);
  const [submitUrl, setSubmitUrl] = useState('');
  const [submitNote, setSubmitNote] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmRelease, setConfirmRelease] = useState(false);

  const load = useCallback(() => {
    if (!id) return;
    fetchBounty(id)
      .then((d) => {
        if (d.ok && d.bounty) setB(d.bounty);
        else setError(d.error || 'Bounty not found.');
      })
      .catch((e: Error) => setError(e.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action: string, fn: () => Promise<{ hashHex: string }>) {
    setBusy(action);
    setTxHash(null);
    setTxError(null);
    try {
      const r = await fn();
      setTxHash(r.hashHex);
      // Give the chain a moment to index, then reload.
      setTimeout(load, 5000);
    } catch (e) {
      setTxError(e instanceof Error ? e.message : 'Transaction failed.');
    } finally {
      setBusy(null);
    }
  }

  const isPoster = !!address && !!b && address === b.poster;
  const isWorker = !!address && !!b && address === b.worker;

  // Expiry (ClaimExpired): anyone may settle an overdue bounty.
  const nowSec = now / 1000;
  const claimOverdue = !!b && (b.status === 0 || b.status === 1) && nowSec > b.claimDeadline;
  const reviewOverdue = !!b && b.status === 2 && nowSec > b.reviewDeadline;

  const steps = [
    { label: 'Posted', done: true, active: b?.status === 0 },
    { label: 'Claimed', done: (b?.status ?? 0) >= 1 && b?.status !== 4 && b?.status !== 5, active: b?.status === 1 },
    { label: 'Submitted', done: (b?.status ?? 0) >= 2 && b?.status !== 4 && b?.status !== 5, active: b?.status === 2 },
    { label: 'Paid', done: b?.status === 3, active: false },
  ];

  return (
    <>
      <Head>
        <title>{b ? `${b.title} — Questboard` : 'Bounty — Questboard'}</title>
      </Head>
      <div className="min-h-screen tavern-wood">
        <Nav active="bounties" />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link href="/bounties" className="text-sm text-amber-300 hover:text-amber-200">← All bounties</Link>
          {error && (
            <div className="mt-6 bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-red-200">
              {error} <a href="/bounties" className="underline">Back to the board.</a>
            </div>
          )}
          {!b && !error && <p className="mt-6 text-amber-200/70">Loading bounty from the chain…</p>}
          {b && (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 mt-4">
                <h1 className="font-display text-3xl md:text-5xl font-black text-amber-50 leading-tight">{b.title}</h1>
                <span className="shrink-0 font-space-mono text-xs font-bold px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/40">
                  {STATUS_LABEL[b.status] ?? 'Unknown'} · {b.id}
                </span>
              </div>

              {/* Timeline */}
              <div className="flex flex-wrap items-center gap-2 mt-6">
                {steps.map((s, i) => (
                  <React.Fragment key={s.label}>
                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-full border transition duration-300 ${
                        s.done ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' : s.active ? 'bg-amber-500/15 text-amber-300 border-amber-500/40' : 'bg-black/30 text-amber-200/50 border-white/10'
                      }`}
                    >
                      {s.done ? '✓ ' : ''}{s.label}
                    </span>
                    {i < steps.length - 1 && <span className="text-amber-200/30">→</span>}
                  </React.Fragment>
                ))}
              </div>

              <div className="grid md:grid-cols-3 gap-6 mt-8">
                <div className="md:col-span-2 bg-[#111010] border border-white/10 rounded-2xl p-6">
                  <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-3">
                    <span className="text-amber-500">■</span> Description
                  </p>
                  <p className="text-amber-200/85 leading-relaxed whitespace-pre-wrap">{b.description}</p>
                  {b.submissionUrl && (
                    <p className="mt-5 text-sm">
                      <span className="text-amber-200/70">Submission: </span>
                      <a href={b.submissionUrl} target="_blank" rel="noopener noreferrer" className="text-amber-300 underline break-all">
                        {b.submissionUrl}
                      </a>
                      {b.submissionNote && <span className="block text-amber-200/75 mt-1">“{b.submissionNote}”</span>}
                    </p>
                  )}
                  {b.rejectionReason && (
                    <p className="mt-5 text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
                      Last rejection: “{b.rejectionReason}”
                    </p>
                  )}
                  <p className="mt-5 text-sm">
                    <a href={`${GNOWEB_URL}:bounty/${b.id}`} target="_blank" rel="noopener noreferrer" className="text-amber-200/70 hover:text-amber-100 underline">
                      View this bounty on gnoweb ↗
                    </a>
                  </p>
                </div>

                <div className="bg-[#111010] border border-white/10 rounded-2xl p-6 h-fit">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <span className="text-sm text-amber-200/50">Reward</span>
                    <span className="font-space-mono text-2xl font-bold text-amber-300">{b.rewardGnot} GNOT</span>
                  </div>
                  <div className="mt-3 space-y-2.5 text-sm">
                    <div className="flex justify-between border-b border-white/5 pb-2.5"><span className="text-amber-200/50">Posted by</span><code className="text-amber-100/80 text-xs font-space-mono" title={b.poster}>{shortAddr(b.poster)}</code></div>
                    {b.worker && <div className="flex justify-between border-b border-white/5 pb-2.5"><span className="text-amber-200/50">Worker</span><code className="text-amber-100/80 text-xs font-space-mono" title={b.worker}>{shortAddr(b.worker)}</code></div>}
                    <div className="flex justify-between border-b border-white/5 pb-2.5"><span className="text-amber-200/50">Posted</span><span className="text-amber-100/80 text-xs font-space-mono">{formatDeadline(b.createdAt)}</span></div>
                    <div className="flex justify-between border-b border-white/5 pb-2.5"><span className="text-amber-200/50">Claim by</span><span className="text-amber-100/80 text-xs font-space-mono">{formatDeadline(b.claimDeadline)}</span></div>
                    <div className="flex justify-between border-b border-white/5 pb-2.5"><span className="text-amber-200/50">Review by</span><span className="text-amber-100/80 text-xs font-space-mono">{formatDeadline(b.reviewDeadline)}</span></div>
                    <div className="flex justify-between">
                      <span className="text-amber-200/50">Time left</span>
                      <span className="text-amber-100/80 text-xs font-space-mono font-bold">{formatRemaining(b.status === 3 ? b.reviewDeadline : b.claimDeadline, now)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Wallet actions */}
              <div className="bg-[#111010] border border-white/10 rounded-2xl p-6 mt-6">
                <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-2">
                  <span className="text-amber-500">■</span> Act
                </p>
                <h2 className="font-display text-xl font-black text-amber-50 mb-3">Work on this bounty.</h2>
                {!address && (
                  <>
                    <p className="text-amber-200/75 text-sm mb-4">Connect your Adena wallet to claim, submit, or approve — right from this page. No wallet? You can still do everything with gnokey (see the commands on the Bounties page).</p>
                    <button onClick={() => void connect()} className="text-sm font-bold bg-amber-500 text-[#1c110a] hover:bg-amber-400 px-5 py-2.5 rounded-full transition">
                      Connect Wallet
                    </button>
                  </>
                )}
                {address && b.status === 0 && (
                  <>
                    {isPoster ? (
                      <>
                        <p className="text-amber-200/75 text-sm mb-4">This is your bounty — you can&apos;t claim your own. Wait for a builder to claim it, or cancel it: the {b.rewardGnot} GNOT escrow comes back to you.</p>
                        <button
                          disabled={busy !== null}
                          onClick={() => {
                            if (!confirmCancel) {
                              setConfirmCancel(true);
                              return;
                            }
                            setConfirmCancel(false);
                            void run('cancel', () => callBoard(address, 'Cancel', [b.id]));
                          }}
                          className="text-sm font-bold bg-red-500/90 text-white hover:bg-red-500 disabled:opacity-60 px-5 py-2.5 rounded-full transition"
                        >
                          {busy === 'cancel' ? 'Waiting for Adena…' : confirmCancel ? 'Click again to confirm cancel' : 'Cancel bounty'}
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="text-amber-200/75 text-sm mb-4">Claim it and the 7-day clock starts. Finish the work, then submit your proof link here.</p>
                        <button
                          disabled={busy !== null}
                          onClick={() => void run('claim', () => callBoard(address, 'Claim', [b.id]))}
                          className="text-sm font-bold bg-emerald-500 text-[#06281a] hover:bg-emerald-400 disabled:opacity-60 px-5 py-2.5 rounded-full transition"
                        >
                          {busy === 'claim' ? 'Waiting for Adena…' : 'Claim this bounty'}
                        </button>
                      </>
                    )}
                  </>
                )}
                {address && b.status === 1 && (
                  <>
                    {isWorker ? (
                      <>
                        <p className="text-amber-200/75 text-sm mb-4">You claimed this bounty. Submit your proof link (GitHub PR, file, or post) before the claim deadline.</p>
                        <input
                          value={submitUrl}
                          onChange={(e) => setSubmitUrl(e.target.value)}
                          placeholder="https://github.com/.../pull/1"
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-amber-100 placeholder:text-amber-200/40 focus:outline-none focus:border-amber-500/60 transition mb-3"
                        />
                        <input
                          value={submitNote}
                          onChange={(e) => setSubmitNote(e.target.value)}
                          placeholder="Short note — what did you do? (optional)"
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-amber-100 placeholder:text-amber-200/40 focus:outline-none focus:border-amber-500/60 transition mb-4"
                        />
                        <button
                          disabled={busy !== null || !submitUrl.startsWith('https://')}
                          onClick={() => void run('submit', () => callBoard(address, 'SubmitWork', [b.id, submitUrl.trim(), submitNote.trim()]))}
                          className="text-sm font-bold bg-amber-500 text-[#1c110a] hover:bg-amber-400 disabled:opacity-60 px-5 py-2.5 rounded-full transition"
                        >
                          {busy === 'submit' ? 'Waiting for Adena…' : 'Submit work'}
                        </button>
                        <button
                          disabled={busy !== null}
                          onClick={() => {
                            if (!confirmRelease) {
                              setConfirmRelease(true);
                              return;
                            }
                            setConfirmRelease(false);
                            void run('release', () => callBoard(address, 'Release', [b.id]));
                          }}
                          className="text-sm font-bold bg-black/40 border border-white/10 text-amber-200 hover:text-amber-100 hover:border-amber-500/50 disabled:opacity-60 px-5 py-2.5 rounded-full transition duration-300 ml-3"
                        >
                          {busy === 'release' ? 'Waiting for Adena…' : confirmRelease ? 'Click again to give it up' : 'Give up this bounty'}
                        </button>
                        <p className="text-xs text-amber-200/50 mt-3">Giving up re-opens the bounty for someone else — no penalty.</p>
                      </>
                    ) : (
                      <p className="text-amber-200/75 text-sm">Claimed by <code className="text-amber-100" title={b.worker}>{shortAddr(b.worker)}</code> — waiting for their submission.</p>
                    )}
                  </>
                )}
                {address && b.status === 2 && (
                  <>
                    {isPoster ? (
                      <>
                        <p className="text-amber-200/75 text-sm mb-4">Work submitted. Approve to pay the worker from escrow, or reject with a reason (max 2 rejections).</p>
                        <div className="flex flex-wrap gap-3">
                          <button
                            disabled={busy !== null}
                            onClick={() => void run('approve', () => callBoard(address, 'Approve', [b.id]))}
                            className="text-sm font-bold bg-emerald-500 text-[#06281a] hover:bg-emerald-400 disabled:opacity-60 px-5 py-2.5 rounded-full transition"
                          >
                            {busy === 'approve' ? 'Waiting for Adena…' : `Approve & pay ${b.rewardGnot} GNOT`}
                          </button>
                        </div>
                        <div className="flex gap-3 mt-4">
                          <input
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Rejection reason (required)"
                            className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-amber-100 placeholder:text-amber-200/40 focus:outline-none focus:border-amber-500/60 transition"
                          />
                          <button
                            disabled={busy !== null || !rejectReason.trim()}
                            onClick={() => void run('reject', () => callBoard(address, 'Reject', [b.id, rejectReason.trim()]))}
                            className="text-sm font-bold bg-red-500/90 text-white hover:bg-red-500 disabled:opacity-60 px-5 py-2.5 rounded-full transition"
                          >
                            {busy === 'reject' ? 'Waiting for Adena…' : 'Reject'}
                          </button>
                        </div>
                      </>
                    ) : (
                      <p className="text-amber-200/75 text-sm">Submitted — waiting for the poster to review.</p>
                    )}
                  </>
                )}
                {address && b.status === 3 && (
                  <p className="text-amber-200/75 text-sm">✅ Paid. {b.rewardGnot} GNOT went to <code className="text-amber-100" title={b.worker}>{shortAddr(b.worker)}</code>.</p>
                )}
                {address && (b.status === 4 || b.status === 5) && (
                  <p className="text-amber-200/75 text-sm">This bounty is {STATUS_LABEL[b.status].toLowerCase()} — no further actions.</p>
                )}
                {address && (claimOverdue || reviewOverdue) && (
                  <div className="mt-5 bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                    <p className="text-amber-200/85 text-sm mb-3">
                      {reviewOverdue
                        ? 'The review deadline has passed. Anyone can settle this bounty — the escrow pays the worker (approval by silence).'
                        : 'The claim deadline has passed. Anyone can settle this bounty — the escrow refunds the poster.'}
                    </p>
                    <button
                      disabled={busy !== null}
                      onClick={() => void run('expire', () => callBoard(address, 'ClaimExpired', [b.id]))}
                      className="text-sm font-bold bg-amber-500 text-[#1c110a] hover:bg-amber-400 disabled:opacity-60 px-5 py-2.5 rounded-full transition"
                    >
                      {busy === 'expire' ? 'Waiting for Adena…' : reviewOverdue ? 'Expire bounty — pay worker' : 'Expire bounty — refund poster'}
                    </button>
                  </div>
                )}
                <TxStatus hashHex={txHash} error={txError} />
                {address && (
                  <p className="text-xs text-amber-200/50 mt-4">
                    Connected as <code title={address}>{shortAddr(address)}</code> · Realm: <code className="break-all">{REALM_PATH}</code>
                  </p>
                )}
              </div>
            </>
          )}
        </main>
        <Footer />
      </div>
    </>
  );
}
