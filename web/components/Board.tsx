import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { GNOWEB_URL, REALM_PATH, SITE_URL, formatDeadline, formatRemaining, shortAddr, type BountyDetail, type BountyRow, type LeaderRow } from '../lib/board';
import { WalletButton } from './Wallet';

/** Slice a list to one page (10 items per page everywhere). */
export function paginate<T>(list: T[], page: number, perPage = 10): T[] {
  return list.slice((page - 1) * perPage, page * perPage);
}

/** Prev / Next pager. Hidden when everything fits on one page. */
export function Pager({ page, total, onPage }: { page: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / 10));
  if (pages <= 1) return null;
  return (
    <div className="flex items-center gap-3 mt-5">
      <button
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className="font-space-mono text-xs font-bold bg-black/40 border border-white/10 text-amber-200 hover:text-amber-100 hover:border-amber-500/50 disabled:opacity-40 px-4 py-2 rounded-full transition duration-300"
      >
        ← Prev
      </button>
      <span className="font-space-mono text-xs text-amber-200/70">
        Page {page} of {pages} · {total} total
      </span>
      <button
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
        className="font-space-mono text-xs font-bold bg-black/40 border border-white/10 text-amber-200 hover:text-amber-100 hover:border-amber-500/50 disabled:opacity-40 px-4 py-2 rounded-full transition duration-300"
      >
        Next →
      </button>
    </div>
  );
}

/** Ticking clock for countdowns (updates every 30s). */
export function useNow(intervalMs = 30000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

/** Mouse-follow 3D tilt wrapper: the card leans toward the cursor. */
export function Tilt({ children, max = 7 }: { children: React.ReactNode; max?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: -py * max, ry: px * max });
  };
  return (
    <div
      ref={ref}
      className="tilt-card h-full"
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{ transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`, transition: 'transform 0.15s ease-out' }}
    >
      {children}
    </div>
  );
}

export function Nav({ active }: { active?: 'bounties' | 'leaderboard' | 'profile' }) {
  // Next.js Link = client-side navigation: the page does NOT reload, so
  // the WalletProvider (and the connected address) stays mounted.
  // A plain <a> would full-reload on every nav and wipe the session.
  const link = (href: string, label: string, isActive?: boolean) => (
    <Link
      href={href}
      className={`text-sm font-medium transition ${
        isActive ? 'text-amber-300 border-b-2 border-amber-400 pb-0.5' : 'text-amber-100/80 hover:text-white'
      }`}
    >
      {label}
    </Link>
  );
  return (
    <nav className="sticky top-0 z-50 bg-[#0d0b09]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <Link href="/" className="flex items-center gap-2.5">
          <img src="/logo.png" alt="Questboard logo" className="h-9 w-9 drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]" />
          <span className="font-display text-xl font-bold tracking-wide text-amber-100">Questboard</span>
        </Link>
        {/* Links sit on their own row on phones so the bar never overflows. */}
        <div className="order-3 w-full sm:order-none sm:w-auto flex items-center gap-4 sm:gap-5">
          {link('/bounties', 'Bounties', active === 'bounties')}
          {link('/leaderboard', 'Leaderboard', active === 'leaderboard')}
          {link('/profile', 'Profile', active === 'profile')}
        </div>
        {/* Live badge sits at the right edge, next to Connect Wallet. */}
        <div className="flex items-center gap-3">
          <span className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            LIVE · ONYX
          </span>
          <WalletButton />
        </div>
      </div>
    </nav>
  );
}

/** Scroll-reveal wrapper: fades + rises into view once, when scrolled to. */
export function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`reveal ${visible ? 'reveal-visible' : ''} ${className}`}>
      {children}
    </div>
  );
}
export function Footer() {
  return (
    <footer className="border-t border-white/10 mt-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid gap-8 sm:grid-cols-3 text-center sm:text-left">
          {/* Brand */}
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2.5 mb-3">
              <img src="/logo.png" alt="Questboard logo" className="h-9 w-9" />
              <span className="font-display text-lg font-bold text-amber-100">Questboard</span>
            </div>
            <p className="text-amber-200/70 text-sm">
              A tavern-themed bounty board on Gno.land. Post a task, lock GNOT in escrow, pay on approval.
            </p>
          </div>
          {/* Explore */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-wide text-amber-100 mb-3">EXPLORE</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/bounties" className="text-amber-200/70 hover:text-amber-200">
                  Bounties
                </Link>
              </li>
              <li>
                <Link href="/leaderboard" className="text-amber-200/70 hover:text-amber-200">
                  Leaderboard
                </Link>
              </li>
              <li>
                <Link href="/profile" className="text-amber-200/70 hover:text-amber-200">
                  Profile
                </Link>
              </li>
            </ul>
          </div>
          {/* Resources */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-wide text-amber-100 mb-3">RESOURCES</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a className="text-amber-200/70 hover:text-amber-200" href={GNOWEB_URL} target="_blank" rel="noopener noreferrer">
                  Open in gnoweb →
                </a>
              </li>
              <li>
                <a className="text-amber-200/70 hover:text-amber-200" href="https://github.com/xxcode66-source/questboard" target="_blank" rel="noopener noreferrer">
                  Source on GitHub →
                </a>
              </li>
              <li>
                <a className="text-amber-200/70 hover:text-amber-200" href="https://dorahacks.io/hackathon/gnome-tavern" target="_blank" rel="noopener noreferrer">
                  Gnome Tavern Hackathon →
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-5 text-center sm:flex sm:items-center sm:justify-between sm:gap-4">
          <p className="text-amber-200/50 text-xs break-all">
            Realm:{' '}
            <a className="text-amber-200/70 hover:text-amber-200 underline" href={GNOWEB_URL} target="_blank" rel="noopener noreferrer">
              {REALM_PATH}
            </a>
          </p>
          <p className="text-amber-200/50 text-xs mt-2 sm:mt-0 shrink-0">
            Built on Gno.land · Gnome Tavern Hackathon 2026 · © 2026 Questboard · MIT License
          </p>
        </div>
      </div>
    </footer>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-[#111010] border border-white/10 rounded-2xl p-5 animate-pulse">
      <div className="h-5 w-3/4 bg-white/10 rounded mb-3" />
      <div className="h-4 w-1/3 bg-white/5 rounded" />
    </div>
  );
}

export function BountyCard({ b }: { b: BountyRow }) {
  return (
    <article className="bg-[#111010] border border-white/10 rounded-2xl p-5 shadow-2xl shadow-black/50 hover:border-amber-500/50 hover:-translate-y-0.5 transition duration-300">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-lg font-bold text-amber-50 leading-snug">{b.title}</h3>
        <span
          className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${
            b.paid ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40' : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
          }`}
        >
          {b.paid ? '✅ Paid' : '● Open'}
        </span>
      </div>
      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
        <span className="text-sm text-amber-200/50">Reward</span>
        <span className="font-space-mono font-bold text-amber-300">{b.reward || '—'}</span>
      </div>
    </article>
  );
}

// Detailed card with a link to the task itself (on-site detail page).
export function BountyDetailCard({ b }: { b: BountyDetail }) {
  const now = useNow();
  const paid = b.status === 3;
  const claimed = b.status === 1;
  const submitted = b.status === 2;
  const deadline = paid ? b.reviewDeadline : b.claimDeadline;
  const deadlineLabel = paid ? 'Reviewed by' : claimed || submitted ? 'Review by' : 'Claim by';
  const remaining = formatRemaining(deadline, now);
  const urgent = !paid && deadline * 1000 - now < 24 * 3600 * 1000;
  return (
    <article className="bg-[#111010] border border-white/10 rounded-2xl p-5 shadow-2xl shadow-black/50 hover:border-amber-500/50 hover:-translate-y-0.5 transition duration-300 flex flex-col h-full">
      <div className="flex items-start justify-between gap-3">
        <span className="font-space-mono text-xs text-amber-200/50">{b.id}</span>
        <span
          className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${
            paid
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40'
              : claimed
                ? 'bg-sky-500/15 text-sky-300 border border-sky-500/40'
                : submitted
                  ? 'bg-violet-500/15 text-violet-300 border border-violet-500/40'
                  : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
          }`}
        >
          {paid ? '✅ Paid' : claimed ? '🛠 Claimed' : submitted ? '👀 Submitted' : '● Open'}
        </span>
      </div>
      <h3 className="font-display text-xl font-bold text-amber-50 leading-snug mt-2">{b.title}</h3>
      {b.description && <p className="text-amber-200/75 text-sm leading-relaxed mt-2 line-clamp-3">{b.description}</p>}
      <div className="mt-4 space-y-2 text-sm">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <span className="text-amber-200/50">Reward</span>
          <span className="font-space-mono font-bold text-amber-300">{b.rewardGnot} GNOT</span>
        </div>
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <span className="text-amber-200/50">Posted by</span>
          <code className="text-amber-100/80 text-xs font-space-mono" title={b.poster}>{shortAddr(b.poster)}</code>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-amber-200/50">{deadlineLabel}</span>
          <span className={`font-space-mono text-xs ${urgent ? 'text-red-300 font-bold' : 'text-amber-100/80'}`}>
            {formatDeadline(deadline)} · {remaining}
          </span>
        </div>
        {paid && b.worker && (
          <div className="flex items-center justify-between border-t border-white/5 pt-2">
            <span className="text-amber-200/50">Completed by</span>
            <code className="text-amber-100/80 text-xs font-space-mono" title={b.worker}>{shortAddr(b.worker)}</code>
          </div>
        )}
      </div>
      <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href={`/bounties/${b.id}`} className="text-sm font-bold text-amber-300 hover:text-amber-200">
          View task →
        </Link>
        <a href={`${GNOWEB_URL}:bounty/${b.id}`} target="_blank" rel="noopener noreferrer" className="text-sm text-amber-200/60 hover:text-amber-100">
          gnoweb ↗
        </a>
        {paid && b.submissionUrl && (
          <a href={b.submissionUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-amber-200/70 hover:text-amber-100 underline">
            Submission ↗
          </a>
        )}
        <a
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`💰 ${b.rewardGnot} GNOT bounty: ${b.title} — Questboard on Gno.land`)}&url=${encodeURIComponent(`${SITE_URL}/bounties/${b.id}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-sky-300 hover:text-sky-200"
          title="Share this bounty on X"
        >
          Share to X ↗
        </a>
      </div>
    </article>
  );
}

export function EmptyBoard({ note }: { note: string }) {
  return (
    <div className="bg-[#111010] border border-dashed border-white/15 rounded-2xl p-10 text-center">
      <img src="/logo.png" alt="Questboard logo" className="h-16 w-16 mx-auto mb-4 opacity-90" />
      <p className="text-amber-100 font-semibold mb-1">The tavern is quiet…</p>
      <p className="text-amber-200/70 text-sm">{note}</p>
    </div>
  );
}

export function LeaderboardTable({ rows }: { rows: LeaderRow[] }) {
  return (
    <div className="bg-[#111010] border border-white/10 rounded-2xl overflow-hidden shadow-2xl shadow-black/50">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-white/10 font-space-mono text-[11px] uppercase tracking-widest text-amber-200/50">
            <th className="px-5 py-3.5 font-semibold">Rank</th>
            <th className="px-5 py-3.5 font-semibold">Builder</th>
            <th className="px-5 py-3.5 font-semibold text-right">Completed</th>
            <th className="px-5 py-3.5 font-semibold text-right">Earned</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.rank} className="border-b border-white/5 last:border-0 hover:bg-amber-500/5 transition duration-300">
              <td className="px-5 py-4">
                <span className={`font-pixel text-sm ${r.rank === 1 ? 'text-amber-400' : r.rank <= 3 ? 'text-amber-200/80' : 'text-white/40'}`}>{r.rank}</span>
              </td>
              <td className="px-5 py-4">
                <Link href={`/profile/${r.builder}`} title={r.builder} className="hover:underline">
                  <code className="text-amber-100 text-sm font-space-mono">
                    {shortAddr(r.builder)}
                  </code>
                </Link>
              </td>
              <td className="px-5 py-4 text-right text-amber-100 font-semibold font-space-mono">{r.completed}</td>
              <td className="px-5 py-4 text-right font-space-mono font-bold text-amber-300">{r.earned}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
