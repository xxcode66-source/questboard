#!/bin/bash
# Deploy Questboard using Docker (no local gno/gnokey needed)
# Usage: ./deploy-docker.sh mykey onyx-1 "https://rpc.onyx.testnets.gno.land:443" questboard

KEY_NAME="${1:-mykey}"
CHAIN_ID="${2:-onyx-1}"
REMOTE="${3:-https://rpc.onyx.testnets.gno.land:443}"
NAMESPACE="${4:-questboard}"

echo "🍺 Questboard Deployment via Docker"
echo "===================================="
echo "Key: $KEY_NAME"
echo "Chain ID: $CHAIN_ID"
echo "Remote: $REMOTE"
echo "Namespace: $NAMESPACE"
echo ""

# Check if Docker is available
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Install Docker Desktop from https://www.docker.com/products/docker-desktop"
    exit 1
fi

# Get current directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

echo "📂 Project root: $PROJECT_ROOT"
echo ""

# Deploy escrow package
echo "📦 Deploying escrow package..."
docker run --rm \
  -v "$PROJECT_ROOT:/workspace" \
  -w "/workspace" \
  ghcr.io/gnolang/gno:latest \
  gnokey maketx addpkg \
    -deposit="100000000ugnot" \
    -pkgdir="./p/$NAMESPACE/escrow" \
    -pkgpath="gno.land/p/$NAMESPACE/escrow" \
    -remote="$REMOTE" \
    -chainid="$CHAIN_ID" \
    -gasfee="1ugnot" \
    -gaslimit="10000000" \
    "$KEY_NAME"

if [ $? -eq 0 ]; then
    echo "✅ Escrow package deployed!"
else
    echo "❌ Failed to deploy escrow package"
    exit 1
fi
echo ""

# Deploy board realm
echo "🎪 Deploying board realm..."
docker run --rm \
  -v "$PROJECT_ROOT:/workspace" \
  -w "/workspace" \
  ghcr.io/gnolang/gno:latest \
  gnokey maketx addpkg \
    -deposit="100000000ugnot" \
    -pkgdir="./r/$NAMESPACE/board" \
    -pkgpath="gno.land/r/$NAMESPACE/board" \
    -remote="$REMOTE" \
    -chainid="$CHAIN_ID" \
    -gasfee="1ugnot" \
    -gaslimit="10000000" \
    "$KEY_NAME"

if [ $? -eq 0 ]; then
    echo "✅ Board realm deployed!"
else
    echo "❌ Failed to deploy board realm"
    exit 1
fi
echo ""

echo "🎉 Deployment complete!"
echo "Visit: https://gnoweb.onyx.testnets.gno.land/r/$NAMESPACE/board"
