# Questboard: Verified API Choices & Design Decisions

**Gno Version**: 1.0+  
**Testnet**: Onyx (onyx-1)  
**RPC**: https://rpc.onyx.testnets.gno.land:443

## Architecture Decisions

### 1. Crossing Functions
- Use `_ realm` parameter for all state-changing functions
- Caller identified via `std.PrevRealm().Addr`
- Coin transfers via `std.SendCoins()` and `std.GetBalance()`

### 2. Data Structures
- **avl.Tree** for bounties (efficient storage)
- **map** for reputation (per-address lookup)
- **Status enum** for state machine

### 3. State Machine
```
Open → Claimed → Submitted → Paid
  ↓                ↓
  Cancelled    Rejected (max 2x)
  Expired
```

### 4. Validation Rules

| Field | Rule |
|-------|------|
| Title | 3–80 chars |
| Description | ≤ 1000 chars |
| Reward | ≥ 1,000,000 ugnot |
| SubmissionURL | ≤ 200 chars, https:// |
| Tags | Max 5, each ≤ 16 chars |
| Deadlines | 1–365 days |

### 5. Security Patterns

- **Caller verification** on every crossing function
- **Escrow invariant** checked after state changes
- **Input validation** before state update
- **Sanitization** of user text before rendering
- **Checks-effects-interactions** pattern for coin sends

## API Reference

### PostBounty
- Requires GNOT payment (escrow)
- Validates all inputs
- Returns bounty ID

### Claim
- Only for Open bounties
- Non-poster only
- Sets worker + deadline

### SubmitWork
- Only for Claimed bounties
- Only by worker
- Sets submission URL

### Approve
- Only for Submitted bounties
- Only by poster
- Sends coins to worker

### Reject
- Max 2 rejections per bounty
- Returns to Claimed state
- 3rd rejection releases worker

### Cancel
- Only for Open bounties
- Refunds poster

## Limitations (v1)

- Single-currency (GNOT only)
- No auto-expiry (manual trigger)
- No dispute resolution
- Reputation not cryptographically verified
