# Questboard: Verified API Choices & Design Decisions

**Gno version**: v1.8.1 (gnomod `gno = "0.9"` — the only supported value)
**Testnet**: Onyx (onyx-1)
**RPC**: https://rpc.onyx.testnets.gno.land:443
**Last verified**: 2026-12-08 — `gno test` escrow 15/15, board 13/13;
`gno fmt` + `gno lint` clean; web build passes.

## Architecture decisions

### 1. Crossing functions (Gno v1.8 API)

- State-changing functions take `cur realm` first.
- Caller is `cur.Previous().Address()` — never `std.PrevRealm()` (the
  `std` package does not exist in v1.8).
- No `cur.IsCurrent()` guard inside crossing functions: the runtime
  puts `cur` into the current realm-context on entry, so it is always
  true there (per `gno-src/AGENTS.md`).
- Payment intake is `unsafe.OriginSend()`, guarded FIRST by
  `cur.Previous().IsUserCall()` — `IsUser()` would also accept
  `maketx run` ephemeral realms that can consume the envelope first.
- Coins move with a RealmSend banker
  (`banker.NewBanker(banker.BankerTypeRealmSend, cur)`); balances are
  read with the readonly banker's `GetCoin(addr, denom)`, never
  `GetCoins()` (denom count on a caller-supplied address is
  third-party-controlled).
- Checks-effects-interactions: state and stats are updated before any
  `SendCoins` call.

### 2. Data structures

- **avl.Tree** (`gno.land/p/nt/avl/v0`) for bounties and reputation —
  the old `gno.land/p/avl` does not exist in v1.8. Bounty IDs are
  zero-padded (`b000001`) so iteration stays in numeric order.
- **Status enum** for the escrow state machine (in the pure escrow
  package, importable by other realms).
- Read functions return **value copies**, never pointers into realm
  state (a stored `/p/` type with exported mutation methods must never
  be returned by pointer).

### 3. State machine

```
Open → Claim → Claimed → SubmitWork → Submitted → Approve → Paid
                                        ↘ Reject (1st) → Claimed (retry)
                                        ↘ Reject (2nd) → Open (worker released)
Open → Cancel → Cancelled (poster refunded)
Claimed → Release → Open (worker gives up; Submitted cannot be released)
Open/Claimed past claim deadline → Expired (poster refunded)
Submitted past review deadline → Expired (worker paid, approval by silence)
```

- Reject max is 2. The 1st rejection returns the bounty to Claimed
  with the reason recorded and the submission cleared; the 2nd
  releases the worker and re-opens the bounty. Escrow stays locked
  for the next worker in both cases.
- `ClaimExpired` is callable by anyone. Open/Claimed expiry refunds
  the poster; Submitted expiry pays the worker.

### 4. Render()

- `Render(path)` routes: `` (home), `bounty/<id>`, `open`,
  `completed`, `leaderboard`, `profile/<addr>`, `help`.
- All user text goes through `sanitize.InlineText` / `sanitize.Block`
  (`gno.land/p/nt/markdown/sanitize/v0`) — never raw interpolation.
- `fmt` is intentionally NOT imported: only a subset is supported in
  Gno, and `gno lint` rejects it here. Formatting uses `strconv` +
  string concatenation.

### 5. PostBounty signature

- `PostBounty(cur realm, title, description, tags string, claimDays,
  reviewDays int64)` — tags are a **comma-separated string**
  (`"docs,beginner"`), because that is what `gnokey maketx call -args`
  can actually pass. The old README example (`"tag1,tag2"` for a
  `[]string` parameter) could never have worked.

### 6. Local testing

- `gnomod.toml` uses `gno = "0.9"`; the board's old `require` line
  was removed (unknown directive in v1.8) and the repo root has an
  empty `gnowork.toml` so `gno test` resolves the local escrow package.
- `gno` needs `GNOROOT` exported to the gno source tree.
- `p/nt/` and `p/onbloc/` vendor unmodified gnolang/gno nt packages
  so `gno test` works offline (the VM's egress proxy breaks gno's
  mainnet-RPC package download). They are test-only, never deployed.
- Tests use the atomicswap/profile idiom: `testing.SetRealm(
  testing.NewUserRealm(addr))` directly in the test function,
  `testing.SetOriginSend(...)` for payable calls, and
  `testing.IssueCoins(realmAddr, ...)` to fund payouts.
