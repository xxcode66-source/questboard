# Vendored Gno packages (not Questboard code)

The packages under `p/nt/` and `p/onbloc/` are unmodified copies of
standard packages from gnolang/gno v1.8.1 (`examples/gno.land/p/...`),
vendored ONLY so `gno test` works offline / without fetching from the
mainnet RPC. They are not Questboard's own code, are not counted in its
lines of code, and are never deployed by `scripts/deploy.sh`
(which only deploys `p/questboard/escrow` and `r/questboard/board`).

- `nt/avl/v0` — AVL tree used by the board realm.
- `nt/markdown/sanitize/v0` — markdown sanitizing used by Render().
- `nt/uassert/v0`, `nt/ufmt/v0`, `nt/testutils/v0`, `onbloc/diff/v0`
  — test helpers used only by `*_test.gno` files.
