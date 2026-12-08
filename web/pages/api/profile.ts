import type { NextApiRequest, NextApiResponse } from 'next';
import { parseBounties, type BountyDetail } from './bounties';

// Builder profile, read straight from the realm with vm/qeval.
//
// GetProfile(addr) returns Profile{Address, Posted, Completed, Earned,
// PaidOut, PostedBounties, CompletedBounties} — the two slices are
// Bounty structs in field order, so the shared parseBounties reads
// them all; the first `Posted` entries are the posted ones, the rest
// are completed work (Paid or Submitted). Claimed-but-not-submitted
// work is NOT in either slice, so it comes from ListByStatus(1)
// filtered by worker.

const RPC = 'https://rpc.onyx.testnets.gno.land:443';
const REALM = 'gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board';

async function qeval(expr: string): Promise<string> {
  const data = '0x' + Buffer.from(expr, 'utf8').toString('hex');
  const url = `${RPC}/abci_query?path=vm/qeval&data=${encodeURIComponent(data)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) throw new Error(`rpc returned ${r.status}`);
    const d = await r.json();
    const resp = d?.result?.response;
    const err = resp?.ResponseBase?.Error;
    if (err) throw new Error(String(err));
    const b64 = resp?.ResponseBase?.Data;
    if (!b64) throw new Error('empty qeval result');
    return Buffer.from(b64, 'base64').toString('utf8');
  } finally {
    clearTimeout(timer);
  }
}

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

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const addr = typeof req.query.addr === 'string' ? req.query.addr.trim() : '';
    if (!/^g1[0-9a-z]{38}$/.test(addr)) {
      res.status(400).json({ ok: false, error: 'invalid address' });
      return;
    }
    const [dump, claimedDump] = await Promise.all([
      qeval(`${REALM}.GetProfile("${addr}")`),
      qeval(`${REALM}.ListByStatus(1, 50)`),
    ]);
    // Profile header comes first in the dump, so the first two plain
    // ints are Posted/Completed and the first two int64s are
    // Earned/PaidOut (before any Bounty struct appears).
    const plain: number[] = [];
    const plainRe = /\((\d+) int\)/g;
    let m: RegExpExecArray | null;
    while ((m = plainRe.exec(dump)) !== null) plain.push(parseInt(m[1], 10));
    const ints: number[] = [];
    const intRe = /\((-?\d+) int64\)/g;
    while ((m = intRe.exec(dump)) !== null) ints.push(parseInt(m[1], 10));
    const all = parseBounties(dump);
    const posted = plain[0] ?? 0;
    const profile: ProfileData = {
      address: addr,
      posted,
      completed: plain[1] ?? 0,
      earnedGnot: (ints[0] ?? 0) / 1e6,
      paidOutGnot: (ints[1] ?? 0) / 1e6,
      postedBounties: all.slice(0, posted),
      completedBounties: all.slice(posted),
      workingOn: parseBounties(claimedDump).filter((b) => b.worker === addr),
    };
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    res.status(200).json({ ok: true, profile });
  } catch (e) {
    res.status(502).json({ ok: false, error: e instanceof Error ? e.message : 'qeval failed' });
  }
}
