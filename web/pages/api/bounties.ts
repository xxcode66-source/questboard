import type { NextApiRequest, NextApiResponse } from 'next';

// Structured bounty data, read straight from the realm with vm/qeval.
//
// Why qeval instead of the gnoweb Render text (/api/board)? The Render
// output for :open lists titles and rewards but no bounty IDs, so the
// website could not link a card to its task page (:bounty/<id>).
// ListOpen / ListByStatus return the full Bounty structs including
// the ID, description, poster, worker and deadlines.
//
// qeval is called server-side against the Onyx RPC with a plain GET
// (no CORS issue server-side). The RPC answers the Go-syntax dump
// of the values, which is parsed below.

const RPC = 'https://rpc.onyx.testnets.gno.land:443';
const REALM = 'gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board';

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
  status: number; // 0 open, 1 claimed, 2 submitted, 3 paid, 4 cancelled, 5 expired
  createdAt: number; // unix seconds
  claimDeadline: number; // unix seconds
  reviewDeadline: number; // unix seconds
}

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

// Parse the Go dump: (slice[(struct{("b000002" string),("g15..." string),
// ("Title" string),("Desc" string),(1000000 int64),("worker" string),
// ("https://..." string),("note" string),("" string),
// (0 gno.land/p/.../escrow.Status),(1796731860 int64),...},...] ...)
export function parseBounties(dump: string): BountyDetail[] {
  const out: BountyDetail[] = [];
  for (const chunk of dump.split('(struct{').slice(1)) {
    const strings: string[] = [];
    const strRe = /\("((?:[^"\\]|\\.)*)" string\)/g;
    let m: RegExpExecArray | null;
    while ((m = strRe.exec(chunk)) !== null) {
      strings.push(m[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\'));
    }
    const ints: number[] = [];
    const intRe = /\((-?\d+) int64\)/g;
    while ((m = intRe.exec(chunk)) !== null) ints.push(parseInt(m[1], 10));
    const statusRe = /\((\d+) gno\.land\/p\/[^)]*escrow\.Status\)/;
    const sm = chunk.match(statusRe);
    if (strings.length < 4 || ints.length < 4 || !sm) continue;
    out.push({
      id: strings[0],
      poster: strings[1],
      title: strings[2],
      description: strings[3],
      rewardGnot: ints[0] / 1e6,
      worker: strings[4] || '',
      submissionUrl: strings[5] || '',
      submissionNote: strings[6] || '',
      // 8th string in the dump is RejectionReason ("" when never rejected).
      rejectionReason: strings[7] || '',
      status: parseInt(sm[1], 10),
      createdAt: ints[1],
      claimDeadline: ints[2],
      reviewDeadline: ints[3],
    });
  }
  return out;
}

function parseStats(dump: string): { posted: number; completed: number; paidGnot: number; escrowedGnot: number } {
  const ints: number[] = [];
  const intRe = /\((-?\d+) int64\)/g;
  let m: RegExpExecArray | null;
  while ((m = intRe.exec(dump)) !== null) ints.push(parseInt(m[1], 10));
  // Stats{Posted, Completed int; TotalPaid, TotalEscrowed int64}
  // The int64s come in field order: TotalPaid, TotalEscrowed.
  // The plain ints come in field order: Posted, Completed.
  const plain: number[] = [];
  const plainRe = /\((\d+) int\)/g;
  while ((m = plainRe.exec(dump)) !== null) plain.push(parseInt(m[1], 10));
  return {
    posted: plain[0] ?? 0,
    completed: plain[1] ?? 0,
    paidGnot: (ints[0] ?? 0) / 1e6,
    escrowedGnot: (ints[1] ?? 0) / 1e6,
  };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
    if (id) {
      // Single bounty (used by the detail page).
      if (!/^b\d{6}$/.test(id)) {
        res.status(400).json({ ok: false, error: 'invalid bounty id' });
        return;
      }
      const dump = await qeval(`${REALM}.GetBounty("${id}")`);
      const found = parseBounties(dump);
      // A missing bounty still decodes as an empty struct (id "").
      if (found.length === 0 || !found[0].id) {
        res.status(404).json({ ok: false, error: 'bounty not found' });
        return;
      }
      res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=30');
      res.status(200).json({ ok: true, bounty: found[0] });
      return;
    }
    const [openDump, claimedDump, submittedDump, paidDump, statsDump] = await Promise.all([
      qeval(`${REALM}.ListOpen(50)`),
      qeval(`${REALM}.ListByStatus(1, 50)`),
      qeval(`${REALM}.ListByStatus(2, 50)`),
      qeval(`${REALM}.ListByStatus(3, 50)`),
      qeval(`${REALM}.GetStats()`),
    ]);
    const inProgress = [...parseBounties(claimedDump), ...parseBounties(submittedDump)].sort((a, b) =>
      a.id < b.id ? 1 : -1,
    );
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    res.status(200).json({
      ok: true,
      open: parseBounties(openDump),
      inProgress,
      paid: parseBounties(paidDump),
      stats: parseStats(statsDump),
    });
  } catch (e) {
    res.status(502).json({ ok: false, error: e instanceof Error ? e.message : 'qeval failed' });
  }
}
