#!/bin/bash
# Questboard demo / smoke check — no keys, no signing, no spending.
# 1) gno test (if gno is installed)  2) web build  3) live gnoweb check.
set -u
cd "$(dirname "$0")/.." || exit 1

# The gno binary needs GNOROOT pointing at the gno source tree.
if [ -z "${GNOROOT:-}" ] && [ -d "$HOME/workspace/.toolchain/gno-src" ]; then
  export GNOROOT="$HOME/workspace/.toolchain/gno-src"
fi
if ! command -v gno >/dev/null 2>&1 && [ -x "$HOME/.gno/bin/gno" ]; then
  export PATH="$HOME/.gno/bin:$PATH"
fi

echo "== 1. Gno tests =="
if command -v gno >/dev/null 2>&1; then
  gno test ./p/questboard/escrow/ ./r/questboard/board/ || exit 1
  gno fmt -diff ./p/questboard/escrow/ ./r/questboard/board/ || exit 1
  gno lint ./p/questboard/escrow/ ./r/questboard/board/ || exit 1
else
  echo "SKIP: gno not installed (https://docs.gno.land)"
fi

echo "== 2. Web build =="
if [ -d web ]; then
  (cd web && npm install --no-audit --no-fund >/dev/null 2>&1 && npm run build) || exit 1
fi

echo "== 3. Live realm check =="
curl -fsS -o /dev/null -w "gnoweb: %{http_code}\n" \
  "https://gnoweb.onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board" \
  || echo "gnoweb: unreachable or realm not deployed yet (deploy first: bash scripts/deploy.sh <key> onyx-1 https://rpc.onyx.testnets.gno.land:443 questboard)"

echo "Demo checks done."
