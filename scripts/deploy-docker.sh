#!/bin/bash
# Deploy Questboard using Docker (no local gno/gnokey needed).
# Usage: ./deploy-docker.sh mykey [chain-id] [rpc] [namespace]
#
# The gnokey keystore from the host ($GNOHOME, default ~/.config/gno)
# is mounted into the container so gnokey can sign. gnokey prompts for
# the key password inside the container; no private key is ever passed
# on the command line. Image is pinned to v1.8.1 (do not use :latest).
set -euo pipefail

KEY_NAME="${1:-mykey}"
CHAIN_ID="${2:-onyx-1}"
REMOTE="${3:-https://rpc.onyx.testnets.gno.land:443}"
NAMESPACE="${4:-g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs}"
IMAGE="ghcr.io/gnolang/gno:v1.8.1"
GNOHOME="${GNOHOME:-$HOME/.config/gno}"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is not installed. See https://www.docker.com/products/docker-desktop" >&2
  exit 1
fi
if [ ! -d "$GNOHOME" ]; then
  echo "Keystore not found at $GNOHOME. Run: gnokey add $KEY_NAME (then fund it at https://faucet.gno.land)" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

echo "🍺 Questboard Deployment via Docker ($IMAGE)"
echo "Key: $KEY_NAME | Chain: $CHAIN_ID | Remote: $REMOTE | Namespace: $NAMESPACE"
echo ""

if ! docker run --rm -v "$GNOHOME:/root/.config/gno" "$IMAGE" gnokey list 2>/dev/null | grep -q "$KEY_NAME"; then
  echo "Key '$KEY_NAME' not found in the gnokey keystore at $GNOHOME." >&2
  exit 1
fi

for pkg in escrow board; do
  if [ "$pkg" = escrow ]; then
    PKGDIR="./p/questboard/escrow"
    PKGPATH="gno.land/p/$NAMESPACE/questboard/escrow"
    GAS_WANTED="30000000"
  else
    PKGDIR="./r/questboard/board"
    PKGPATH="gno.land/r/$NAMESPACE/questboard/board"
    GAS_WANTED="60000000"
  fi
  echo "📦 Deploying $pkg..."
  docker run --rm \
    -v "$PROJECT_ROOT:/workspace" \
    -v "$GNOHOME:/root/.config/gno" \
    -w "/workspace" \
    "$IMAGE" \
    gnokey maketx addpkg \
      -max-deposit="100000000ugnot" \
      -pkgdir="$PKGDIR" \
      -pkgpath="$PKGPATH" \
      -remote="$REMOTE" \
      -chainid="$CHAIN_ID" \
      -gas-fee="100000ugnot" \
      -gas-wanted="$GAS_WANTED" \
      "$KEY_NAME"
  echo "✅ $pkg deployed!"
done

echo ""
echo "🎉 Deployment complete!"
echo "Visit: https://gnoweb.onyx.testnets.gno.land/r/$NAMESPACE/questboard/board"
