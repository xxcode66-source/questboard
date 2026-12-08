import React, { useState } from 'react';
import { callBoard, txUrl } from '../lib/adena';
import { useWallet } from './Wallet';

const TAG_RE = /^[a-z0-9-]+$/;

/** One-tap starting points — the poster edits the text before posting. */
const TEMPLATES = [
  {
    label: '🎨 Design',
    title: 'Design an OG banner for Questboard',
    description: 'Design a 1200x630 OG/social banner in the tavern theme with the Q logo. Submit the image link.',
    tags: 'design,branding',
    reward: '5',
    claimDays: '14',
  },
  {
    label: '📝 Docs',
    title: 'Write a Questboard tutorial for new builders',
    description:
      'Write a step-by-step tutorial (README or blog post) showing how to post a bounty, claim it, submit work, and get paid on Questboard. Submit the published link.',
    tags: 'docs,tutorial',
    reward: '10',
    claimDays: '14',
  },
  {
    label: '🔍 Audit',
    title: 'Security review of the escrow contract',
    description:
      'Read p/questboard/escrow in the repo and report one concrete improvement (bug, gas saving, or edge case) as a GitHub issue or PR. Submit the link.',
    tags: 'audit,review',
    reward: '10',
    claimDays: '14',
  },
  {
    label: '🎬 Video',
    title: 'Record a 60-second video walkthrough of the board',
    description:
      'Record a short screen walkthrough of the live board: open bounties, a bounty detail page, and the leaderboard. Submit the video link.',
    tags: 'video,demo',
    reward: '8',
    claimDays: '14',
  },
];

/** Post a bounty from the website with the connected Adena wallet. */
export default function PostBountyForm({ onPosted }: { onPosted: () => void }) {
  const { address, balanceGnot, connect } = useWallet();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [reward, setReward] = useState('1');
  const [claimDays, setClaimDays] = useState('7');
  const [reviewDays, setReviewDays] = useState('7');
  const [busy, setBusy] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function applyTemplate(t: (typeof TEMPLATES)[number]) {
    setTitle(t.title);
    setDescription(t.description);
    setTags(t.tags);
    setReward(t.reward);
    setClaimDays(t.claimDays);
    setError(null);
  }

  function validate(): string | null {
    if (title.trim().length < 3 || title.trim().length > 80) return 'Title must be 3–80 characters.';
    if (description.trim().length === 0 || description.length > 1000) return 'Description must be 1–1000 characters.';
    const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean);
    if (tagList.length > 5) return 'At most 5 tags.';
    for (const t of tagList) {
      if (t.length > 16 || !TAG_RE.test(t)) return `Bad tag "${t}" — lowercase letters, numbers and dashes only, max 16 chars.`;
    }
    const r = Number(reward);
    if (!Number.isFinite(r) || r < 1) return 'Reward must be at least 1 GNOT.';
    const cd = Number(claimDays);
    const rd = Number(reviewDays);
    if (!Number.isInteger(cd) || cd < 1 || cd > 365) return 'Claim days must be 1–365.';
    if (!Number.isInteger(rd) || rd < 1 || rd > 365) return 'Review days must be 1–365.';
    return null;
  }

  async function submit() {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    if (!address) return;
    const rewardUgnot = Math.round(Number(reward) * 1e6);
    if (balanceGnot !== null && balanceGnot < Number(reward) + 1) {
      setError(`Not enough GNOT — you need ~${Number(reward) + 1} GNOT (reward + gas/storage). Your balance: ${balanceGnot} GNOT. Get more from faucet.gno.land.`);
      return;
    }
    setBusy(true);
    setError(null);
    setTxHash(null);
    try {
      const r = await callBoard(
        address,
        'PostBounty',
        [title.trim(), description.trim(), tags.split(',').map((t) => t.trim()).filter(Boolean).join(','), claimDays, reviewDays],
        rewardUgnot,
        30000000,
      );
      setTxHash(r.hashHex);
      setTitle('');
      setDescription('');
      setTags('');
      setReward('1');
      onPosted();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Posting failed.');
    } finally {
      setBusy(false);
    }
  }

  const inputCls = 'w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-amber-100 placeholder:text-amber-200/40 focus:outline-none focus:border-amber-500/60 transition';

  return (
    <div className="bg-[#111010] border border-white/10 rounded-2xl p-6 mb-10 hover:border-amber-500/30 transition duration-300">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-space-mono text-xs tracking-widest text-amber-500 mb-2">
            <span className="text-amber-500">■</span> Post
          </p>
          <h2 className="font-display text-2xl font-black text-amber-50">
            Post a bounty<span className="text-amber-500">.</span>
          </h2>
          <p className="text-amber-200/70 text-sm mt-1">Fund it with GNOT from your Adena wallet — the reward sits in escrow until you approve the work.</p>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="shrink-0 text-sm font-bold bg-amber-500 text-[#1c110a] hover:bg-amber-400 px-5 py-2.5 rounded-full transition"
        >
          {open ? 'Close' : '+ Post a bounty'}
        </button>
      </div>
      {open && (
        <div className="mt-6 space-y-4">
          {!address && (
            <p className="text-sm text-amber-200/80">
              Connect your Adena wallet first — the button is in the top bar.{' '}
              <button onClick={() => void connect()} className="font-bold text-amber-300 underline">Connect Wallet</button>
            </p>
          )}
          <div>
            <p className="text-xs text-amber-200/70 mb-2">Start from a template — edit anything before posting:</p>
            <div className="flex flex-wrap gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.label}
                  onClick={() => applyTemplate(t)}
                  className="text-xs font-bold bg-black/40 border border-white/10 text-amber-200 hover:text-amber-100 hover:border-amber-500/60 px-3 py-1.5 rounded-full transition duration-300"
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title — e.g. Translate README to Bahasa Indonesia" className={inputCls} maxLength={80} />
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description — what exactly needs to be done, and what counts as finished?" rows={4} className={inputCls} maxLength={1000} />
          <div className="grid sm:grid-cols-2 gap-4">
            <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags — docs,i18n (comma separated, optional)" className={inputCls} />
            <div className="grid grid-cols-3 gap-3">
              <label className="block">
                <span className="text-xs text-amber-200/70">Reward (GNOT)</span>
                <input value={reward} onChange={(e) => setReward(e.target.value)} type="number" min="1" step="0.5" className={inputCls} />
              </label>
              <label className="block">
                <span className="text-xs text-amber-200/70">Claim (days)</span>
                <input value={claimDays} onChange={(e) => setClaimDays(e.target.value)} type="number" min="1" max="365" className={inputCls} />
              </label>
              <label className="block">
                <span className="text-xs text-amber-200/70">Review (days)</span>
                <input value={reviewDays} onChange={(e) => setReviewDays(e.target.value)} type="number" min="1" max="365" className={inputCls} />
              </label>
            </div>
          </div>
          <p className="text-xs text-amber-200/60">
            Cost: {reward || '1'} GNOT reward (locked in escrow) + ~0.1 GNOT gas + ~0.5 GNOT storage. Your balance: {balanceGnot === null ? '—' : `${balanceGnot} GNOT`}.
          </p>
          {error && <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">❌ {error}</p>}
          {txHash && (
            <p className="text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-3">
              ✅ Bounty posted! Tx:{' '}
              <a href={txUrl(txHash)} target="_blank" rel="noopener noreferrer" className="underline font-mono text-xs break-all">{txHash}</a>
              <br />
              <span className="text-emerald-200/70 text-xs">It appears on the board below after a few seconds — hit refresh if needed.</span>
            </p>
          )}
          <button
            onClick={() => void submit()}
            disabled={busy || !address}
            className="text-sm font-bold bg-amber-500 text-[#1c110a] hover:bg-amber-400 disabled:opacity-60 px-6 py-2.5 rounded-full transition"
          >
            {busy ? 'Waiting for Adena…' : `Post bounty — ${reward || '1'} GNOT`}
          </button>
        </div>
      )}
    </div>
  );
}
