# 🍺 Questboard

A **tavern-themed bounty board** on Gno.land. Post tasks with native GNOT payment, builders claim and complete them, payment held in escrow until approval.

## Why Questboard?

Gno.land needed a reusable, production-grade bounty escrow system. Questboard is:
- **Secure**: Escrow pattern prevents rug pulls; all state transitions verified
- **Composable**: Pure package (`p/questboard/escrow`) importable by other realms
- **User-friendly**: Works with gnokey, Adena wallet, and gnoweb UI
- **On-chain**: All logic and state live trustlessly on Gno.land

## Features

- 📝 **Post Bounties**: Post a task, fund it with GNOT (minimum 0.001 GNOT = 1,000,000 ugnot)
- 🎯 **Claim & Work**: Builders claim, submit work (GitHub link, notes, etc.)
- ✅ **Approve & Pay**: Poster reviews, approves → worker paid from escrow
- 🔄 **Reject & Reiterate**: Poster can reject (max 2 times); worker gets another chance or is released
- ⏱️ **Deadlines**: Claim deadline (how long to work) + Review deadline (how long to decide)
- 💰 **Reputation**: On-chain reputation cards (bounties posted, completed, earned)
- 🎪 **Tavern UI**: Polished web UI with emoji, stats, leaderboard, user profiles

## Quick Start

### 1. Install Gno

```bash
curl -fsSL https://raw.githubusercontent.com/gnolang/gno/master/misc/install.sh | sh
export PATH="$PATH:$HOME/.gno/bin"
gno version
```

### 2. Local Testing with gnodev

```bash
gnodev
# Then visit http://localhost:8888/r/questboard/board
```

### 3. Deploy to Testnet

```bash
# Get testnet GNOT
# Visit https://faucet.gno.land and request funds

# Deploy
./scripts/deploy.sh mykey onyx-1 "https://rpc.onyx.testnets.gno.land:443" questboard

# Check deployment
# https://gnoweb.onyx.testnets.gno.land/r/questboard/board
```

## Architecture

### Package vs Realm

```
p/questboard/escrow          Reusable pure logic (state machine, validation)
   ├─ Type: Bounty, Status, Reputation
   ├─ State Machine: Open → Claimed → Submitted → Paid (or cancelled/expired)
   ├─ Validators: title, description, URL, reward, tags, deadlines
   └─ Fully unit-tested (100+ test cases)

r/questboard/board          Stateful realm (UI, caller tracking, coin sending)
   ├─ State: avl.Tree of bounties, reputation map, global stats
   ├─ Crossing functions: PostBounty, Claim, SubmitWork, Approve, Reject, Cancel, Release, ClaimExpired
   ├─ Read helpers: GetBounty, ListOpen, Profile
   ├─ Render (gnoweb UI): home, bounty detail, open/completed lists, user profile, leaderboard, help
   └─ Realm tests: full workflows, caller verification, balance invariants
```

## API Reference (Quick)

### Posting a Bounty
```bash
gnokey maketx call -pkgpath="gno.land/r/questboard/board" \
  -func="PostBounty" \
  -args "Title" -args "Description" -args "tag1,tag2" \
  -args "7" -args "14" \
  -send="5000000ugnot" \
  mykey
```

### Claim
```bash
gnokey maketx call -pkgpath="gno.land/r/questboard/board" \
  -func="Claim" -args "b1" mykey
```

### Submit Work
```bash
gnokey maketx call -pkgpath="gno.land/r/questboard/board" \
  -func="SubmitWork" \
  -args "b1" -args "https://github.com/pr/link" -args "Done!" mykey
```

### Approve & Pay
```bash
gnokey maketx call -pkgpath="gno.land/r/questboard/board" \
  -func="Approve" -args "b1" mykey
```

## Security

Questboard prioritizes security at every level:

- **Caller Verification**: Every state-changing function verifies `std.PrevRealm().Addr` matches expected actor
- **Escrow Invariant**: `sum(all non-final bounty rewards) ≤ realm balance`
- **Checks-Effects-Interactions**: Validate → Update state → Send coins
- **Input Validation**: Title, description, reward, URL, tags
- **Sanitization**: All user text sanitized before rendering
- **Deadline Bounds**: Prevents indefinite holds
- **Rejection Limits**: Max 2 rejections per bounty

## Testing

```bash
# Format
gno fmt ./...

# Lint
gno lint ./...

# Run tests
gno test ./p/questboard/escrow/...
gno test ./r/questboard/board/...
```

## Deployment to Testnet

```bash
bash scripts/deploy.sh mykey onyx-1 "https://rpc.onyx.testnets.gno.land:443" questboard
```

## Demo

```bash
bash scripts/demo.sh onyx-1 "https://rpc.onyx.testnets.gno.land:443" key1 key2 questboard
```

## Documentation

- **START_HERE.md** - Quick start (5 min)
- **DEPLOY.md** - Deployment guide
- **docs/DECISIONS.md** - Verified API choices
- **docs/DEMO_SCRIPT.md** - Video script
- **BUILD_SUMMARY.md** - Project overview

## License

MIT License - see LICENSE file.

---

Built with 🍺 on Gno.land.
