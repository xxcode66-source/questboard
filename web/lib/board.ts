// Shared parsing for the live realm data returned by /api/board.
// The API returns the realm's Render output as clean text lines; these
// helpers turn the markdown-ish lines into structured rows.
//
// Render formats (see r/questboard/board/board.gno):
//   open:      "- <title> - <reward> GNOT"
//   completed: "- <title> - <reward> GNOT ✅"
//   leaderboard rows: groups of 4 lines: rank, builder, completed, earned
//   home stats: a label line followed by a ": <value>" line.

export const REALM_PATH =
  'gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board';
export const GNOWEB_URL = `https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board`;
export const SITE_URL = 'https://questboard-eight-sepia.vercel.app';

export interface BoardResponse {
  ok: boolean;
  view: string;
  text?: string;
  lines?: string[];
  error?: string;
}

export async function fetchBoard(view: string): Promise<BoardResponse> {
  const r = await fetch(`/api/board?view=${encodeURIComponent(view)}`);
  return (await r.json()) as BoardResponse;
}

export interface BountyRow {
  title: string;
  reward: string;
  paid: boolean;
}

export function parseBounties(lines: string[]): BountyRow[] {
  // gnoweb's md-renderer drops the markdown list bullet, so a bounty
  // line arrives as "<title> - <reward> GNOT" with no "- " prefix.
  // Match on the reward suffix instead of the bullet.
  return lines
    .map((l) => {
      const paid = l.endsWith('✅');
      const clean = paid ? l.slice(0, -1).trim() : l;
      const m = clean.match(/^(.*) - ([\d.]+ GNOT)$/);
      return m
        ? { title: m[1].trim(), reward: formatGnot(m[2]), paid }
        : null;
    })
    .filter((b): b is BountyRow => b !== null);
}

// "1.000000 GNOT" -> "1 GNOT", "0.250000 GNOT" -> "0.25 GNOT".
// Same value, just without the trailing zeros the chain prints.
export function formatGnot(amount: string): string {
  const m = amount.match(/^([\d.]+)\s*GNOT$/);
  if (!m) return amount;
  const n = parseFloat(m[1]);
  if (Number.isNaN(n)) return amount;
  return `${n} GNOT`;
}

export interface LeaderRow {
  rank: number;
  builder: string;
  completed: number;
  earned: string;
}

export function parseLeaderboard(lines: string[]): LeaderRow[] {
  // Skip the title + 4 header cells ("#", "Builder", "Completed", "Earned").
  const body = lines.slice(1);
  const start = body.findIndex((l) => /^\d+$/.test(l));
  const cells = start >= 0 ? body.slice(start) : [];
  const rows: LeaderRow[] = [];
  for (let i = 0; i + 3 < cells.length; i += 4) {
    const rank = parseInt(cells[i], 10);
    if (Number.isNaN(rank)) continue;
    rows.push({
      rank,
      builder: cells[i + 1],
      completed: parseInt(cells[i + 2], 10) || 0,
      earned: formatGnot(cells[i + 3]),
    });
  }
  return rows;
}

export interface BoardStats {
  open: string;
  completed: string;
  escrowed: string;
}

export function parseStats(lines: string[]): BoardStats {
  const get = (label: string): string => {
    const i = lines.findIndex((l) => l === label);
    if (i >= 0 && i + 1 < lines.length && lines[i + 1].startsWith(':')) {
      return lines[i + 1].slice(1).trim();
    }
    return '—';
  };
  return {
    open: get('Open Bounties'),
    completed: get('Completed'),
    escrowed: formatGnot(get('Total Escrowed')),
  };
}

export function shortAddr(addr: string): string {
  if (addr.length <= 14) return addr;
  return `${addr.slice(0, 8)}…${addr.slice(-6)}`;
}

// Structured bounties from /api/bounties (qeval: full structs with IDs,
// so cards can link to their task page :bounty/<id>).
export interface BountyDetail {
  id: string;
  poster: string;
  title: string;
  description: string;
  rewardGnot: number;
  worker: string;
  submissionUrl: string;
  submissionNote: string;
  rejectionReason: string;
  status: number;
  createdAt: number; // unix seconds
  claimDeadline: number;
  reviewDeadline: number;
}

export interface BountiesResponse {
  ok: boolean;
  open?: BountyDetail[];
  inProgress?: BountyDetail[];
  paid?: BountyDetail[];
  bounty?: BountyDetail;
  stats?: { posted: number; completed: number; paidGnot: number; escrowedGnot: number };
  error?: string;
}

export async function fetchBounties(): Promise<BountiesResponse> {
  const r = await fetch('/api/bounties');
  return (await r.json()) as BountiesResponse;
}

export async function fetchBounty(id: string): Promise<BountiesResponse> {
  const r = await fetch(`/api/bounties?id=${encodeURIComponent(id)}`);
  return (await r.json()) as BountiesResponse;
}

// Builder profile from /api/profile (qeval GetProfile + claimed list).
export interface ProfileData {
  address: string;
  posted: number;
  completed: number;
  earnedGnot: number;
  paidOutGnot: number;
  postedBounties: BountyDetail[];
  completedBounties: BountyDetail[];
  workingOn: BountyDetail[];
}

export async function fetchProfile(addr: string): Promise<{ ok: boolean; profile?: ProfileData; error?: string }> {
  const r = await fetch(`/api/profile?addr=${encodeURIComponent(addr)}`);
  return (await r.json()) as { ok: boolean; profile?: ProfileData; error?: string };
}

export function formatDeadline(unixSeconds: number): string {
  if (!unixSeconds) return '—';
  return new Date(unixSeconds * 1000).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Live countdown text, e.g. "6d 4h left" / "3h 12m left" / "Expired". */
export function formatRemaining(deadlineUnix: number, nowMs: number): string {
  if (!deadlineUnix) return '—';
  const diff = deadlineUnix * 1000 - nowMs;
  if (diff <= 0) return 'Expired';
  const s = Math.floor(diff / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h left`;
  if (h > 0) return `${h}h ${m}m left`;
  if (m > 0) return `${m}m left`;
  return `${s}s left`;
}
