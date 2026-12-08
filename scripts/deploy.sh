#!/bin/bash
# Deploy Questboard to Gno testnet

KEY_NAME="${1:-mykey}"
CHAIN_ID="${2:-onyx-1}"
REMOTE="${3:-https://rpc.onyx.testnets.gno.land:443}"
NAMESPACE="${4:-questboard}"

echo "🍺 Questboard Deployment"
echo "========================"
echo "Key: $KEY_NAME"
echo "Chain ID: $CHAIN_ID"
echo "Remote: $REMOTE"
echo "Namespace: $NAMESPACE"
echo ""

# Deploy escrow package
echo "📦 Deploying escrow package..."
gnokey maketx addpkg \
  -deposit="100000000ugnot" \
  -pkgdir="./p/$NAMESPACE/escrow" \
  -pkgpath="gno.land/p/$NAMESPACE/escrow" \
  -remote="$REMOTE" \
  -chainid="$CHAIN_ID" \
  -gasfee="1ugnot" \
  -gaslimit="10000000" \
  "$KEY_NAME"

echo "✅ Escrow package deployed!"
echo ""

# Deploy board realm
echo "🎪 Deploying board realm..."
gnokey maketx addpkg \
  -deposit="100000000ugnot" \
  -pkgdir="./r/$NAMESPACE/board" \
  -pkgpath="gno.land/r/$NAMESPACE/board" \
  -remote="$REMOTE" \
  -chainid="$CHAIN_ID" \
  -gasfee="1ugnot" \
  -gaslimit="10000000" \
  "$KEY_NAME"

echo "✅ Board realm deployed!"
echo ""
echo "🎉 Deployment complete!"
echo "Visit: https://gnoweb.onyx.testnets.gno.land/r/$NAMESPACE/board"
