#!/bin/bash
# Deploy Questboard to Gno testnet (Onyx).
# Usage: bash scripts/deploy.sh <key-name> [chain-id] [rpc] [namespace]
# The key must already exist in gnokey (`gnokey add <key>`) and be funded
# via https://faucet.gno.land. gnokey prompts for the key password itself;
# this script never handles passwords or private keys.
#
# Namespace: on Gno.land you can only deploy under your own address
# (or a GNS name you own), so the default namespace is the deployer's
# bech32 address. That makes the live paths
#   gno.land/p/<address>/questboard/escrow
#   gno.land/r/<address>/questboard/board
# Pass a different address/GNS name as $4 if you deploy with another key.
set -euo pipefail

KEY_NAME="${1:-mykey}"
CHAIN_ID="${2:-onyx-1}"
REMOTE="${3:-https://rpc.onyx.testnets.gno.land:443}"
NAMESPACE="${4:-g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs}"

if ! command -v gnokey >/dev/null 2>&1; then
  echo "gnokey not found. Install Gno first: https://docs.gno.land" >&2
  exit 1
fi
if ! gnokey list 2>/dev/null | grep -q "$KEY_NAME"; then
  echo "Key '$KEY_NAME' not found in gnokey. Run: gnokey add $KEY_NAME" >&2
  exit 1
fi

echo "🍺 Questboard Deployment"
echo "========================"
echo "Key: $KEY_NAME"
echo "Chain ID: $CHAIN_ID"
echo "Remote: $REMOTE"
echo "Namespace: $NAMESPACE"
echo ""

echo "📦 Deploying escrow package..."
gnokey maketx addpkg \
  -max-deposit="100000000ugnot" \
  -pkgdir="./p/questboard/escrow" \
  -pkgpath="gno.land/p/$NAMESPACE/questboard/escrow" \
  -remote="$REMOTE" \
  -chainid="$CHAIN_ID" \
  -gas-fee="100000ugnot" \
  -gas-wanted="30000000" \
  "$KEY_NAME"
echo "✅ Escrow package deployed!"
echo ""

echo "🎪 Deploying board realm..."
gnokey maketx addpkg \
  -max-deposit="100000000ugnot" \
  -pkgdir="./r/questboard/board" \
  -pkgpath="gno.land/r/$NAMESPACE/questboard/board" \
  -remote="$REMOTE" \
  -chainid="$CHAIN_ID" \
  -gas-fee="100000ugnot" \
  -gas-wanted="60000000" \
  "$KEY_NAME"
echo "✅ Board realm deployed!"
echo ""
echo "🎉 Deployment complete!"
echo "Visit: https://gnoweb.onyx.testnets.gno.land/r/$NAMESPACE/questboard/board"
