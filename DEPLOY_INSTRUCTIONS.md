# Deploy Questboard to Gno.land Onyx Testnet

Two ways to deploy. Both run the same steps: deploy the escrow package,
then the board realm, on Onyx testnet (`onyx-1`).

> **Namespace rule (important):** on Gno.land you can only deploy under
> your own bech32 address (or a GNS name you own). The scripts default to
> the live deployment's address, `g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs`.
> If you deploy with a different key, pass **your own address** as the
> 4th argument — deploying under any other namespace fails on-chain with
> `unauthorized user`.

## Prerequisites

- `gno` + `gnokey` **v1.8.1** (the code targets this version; newer
  versions may change the `std` API the realm relies on).
- A gnokey key funded with GNOT from https://faucet.gno.land
  (deploy costs ~0.2 GNOT in gas fees, plus a 100,000,000 ugnot
  max-deposit cap per package, which is a cap, not a charge).

## Option A: Native gno CLI (recommended)

### 1. Install gno & gnokey v1.8.1

Download the release for your OS from
https://github.com/gnolang/gno/releases/tag/v1.8.1, extract it, and add
the folder to your `PATH`. Then check:

```bash
gno version
gnokey --version
```

Building from source instead? Clone the repo at tag `v1.8.1` and build
`gnovm/cmd/gno` and `gnovm/cmd/gnokey` with Go (see the Gno docs).

### 2. Set up your key

```bash
# Import from a BIP39 seed phrase (gnokey prompts for it — never paste
# a raw private key anywhere; gnokey has no safe way to import one)
gnokey add mykey --recover

# Verify:
gnokey list
# Your key and address must be listed.

# Optional: check balance
gnokey query auth account <your-address> --remote https://rpc.onyx.testnets.gno.land:443
```

### 3. Deploy

From the repository root:

```bash
bash scripts/deploy.sh mykey
# Equivalent to:
#   bash scripts/deploy.sh mykey onyx-1 https://rpc.onyx.testnets.gno.land:443 g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs
# Deploying with a different key? Pass your own address as $4:
#   bash scripts/deploy.sh mykey onyx-1 https://rpc.onyx.testnets.gno.land:443 <your-address>
```

The script deploys escrow first (`-gas-wanted 30000000`), then the
board realm (`-gas-wanted 60000000`), each with `-gas-fee 100000ugnot`.
gnokey prompts for the key password itself; the script never handles
passwords or private keys.

### 4. Verify

```bash
# Board renders on gnoweb (may take a minute to index after deploy):
# https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board

# Live website reads the board (should show your bounties):
curl -s https://questboard-eight-sepia.vercel.app/api/bounties | head -c 300
```

## Option B: Docker (no local gno install)

```bash
# The host gnokey keystore (~/.config/gno) is mounted into the container
# so gnokey can sign; the password is prompted inside the container.
bash scripts/deploy-docker.sh mykey
# Same optional args as deploy.sh: [chain-id] [rpc] [namespace]
```

Requires Docker Desktop running. Image is pinned to
`ghcr.io/gnolang/gno:v1.8.1` (do not use `:latest`).

## Troubleshooting

### "unauthorized user" when deploying
→ The namespace is not yours. Pass your own address as the 4th
argument (see the namespace rule above). Deploying under
`gno.land/p/questboard/...` or any address you don't own always fails.

### "insufficient balance" / "insufficient funds"
→ Fund the key at https://faucet.gno.land first.

### "out of gas" / simulation fails
→ Raise `-gas-wanted` in `scripts/deploy.sh` (escrow 30,000,000 and
board 60,000,000 are the known-good values for this code; a fresh
deploy of the same code should not need more).

### "connection refused" / 502 from the RPC
→ The public Onyx RPC is occasionally flaky. Wait a few seconds and
retry the same command — do **not** re-run a deploy that already
broadcast, and always verify on gnoweb before re-posting anything: a
gnokey error after broadcast does not prove the transaction failed.

### "Package not found" on gnoweb
→ The realm is not deployed yet, or gnoweb is still indexing it
(give it a minute after a successful deploy).

### "Invalid key"
→ The key is not in gnokey (`gnokey list` to check) or the seed was
wrong. Re-import with `gnokey add <name> --recover`.

## After deployment

The website needs no configuration after a deploy: the network, RPC,
and realm paths are hardcoded in `web/lib/board.ts` and
`web/lib/adena.ts`. To run it locally:

```bash
cd web
npm install
npm run dev   # http://localhost:3000
```

Pushing to `main` auto-deploys the site on Vercel
(https://questboard-eight-sepia.vercel.app).

> **Do not redeploy the realm before the hackathon submission**
> (deadline 2026-12-18 08:00 WIB) without an explicit decision:
> redeploying creates a new realm path, and the live website, video,
> and submission all point at the current one.

## Live deployment (reference)

- Escrow: `gno.land/p/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/escrow`
- Board: `gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board`
- Gnoweb: https://onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board
- Website: https://questboard-eight-sepia.vercel.app
- Repo: https://github.com/xxcode66-source/questboard
- Faucet: https://faucet.gno.land
- Gno docs: https://docs.gno.land
