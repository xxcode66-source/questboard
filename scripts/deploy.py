#!/usr/bin/env python3
"""
Deploy Questboard smart contracts to Gno.land testnet via gnokey.

This script NEVER takes, prints, stores, or passes a private key.
Signing is done by gnokey itself, from a key already in its keystore
(`gnokey add <name>`). If gnokey is missing, it exits with instructions.

On Gno.land you can only deploy under your own address (or a GNS name
you own), so --namespace defaults to the deployer's bech32 address.
Live paths:
    gno.land/p/<address>/questboard/escrow
    gno.land/r/<address>/questboard/board

Usage:
    python3 scripts/deploy.py --key mykey [--chain-id onyx-1]
                               [--rpc https://rpc.onyx.testnets.gno.land:443]
                               [--namespace g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs]
                               [--dry-run]
"""

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_NAMESPACE = "g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs"


def run(cmd, dry_run):
    print("  $ " + " ".join(cmd))
    if dry_run:
        return 0
    result = subprocess.run(cmd)
    return result.returncode


def main():
    parser = argparse.ArgumentParser(description="Deploy Questboard via gnokey")
    parser.add_argument("--key", required=True, help="gnokey key name (already in keystore)")
    parser.add_argument("--chain-id", default="onyx-1")
    parser.add_argument("--rpc", default="https://rpc.onyx.testnets.gno.land:443")
    parser.add_argument("--namespace", default=DEFAULT_NAMESPACE,
                        help="deployer's bech32 address (Gno.land namespace)")
    parser.add_argument("--dry-run", action="store_true", help="print commands without running them")
    args = parser.parse_args()

    if shutil.which("gnokey") is None:
        print("gnokey not found. Install Gno first: https://docs.gno.land")
        print("Then: gnokey add", args.key, "  # import a key, then fund it at https://faucet.gno.land")
        return 1

    for pkg, path, gas_wanted in (
        ("escrow", f"gno.land/p/{args.namespace}/questboard/escrow", "30000000"),
        ("board", f"gno.land/r/{args.namespace}/questboard/board", "60000000"),
    ):
        pkgdir = PROJECT_ROOT / ("p" if pkg == "escrow" else "r") / "questboard" / pkg
        if not pkgdir.is_dir():
            print(f"Package directory not found: {pkgdir}")
            return 1
        print(f"Deploying {pkg} -> {path}")
        code = run([
            "gnokey", "maketx", "addpkg",
            "-max-deposit=100000000ugnot",
            f"-pkgdir={pkgdir}",
            f"-pkgpath={path}",
            f"-remote={args.rpc}",
            f"-chainid={args.chain_id}",
            "-gas-fee=100000ugnot",
            f"-gas-wanted={gas_wanted}",
            args.key,
        ], args.dry_run)
        if code != 0:
            print(f"Failed to deploy {pkg} (exit {code})")
            return code

    print("Deployment complete.")
    print(f"View: https://gnoweb.onyx.testnets.gno.land/r/{args.namespace}/questboard/board")
    return 0


if __name__ == "__main__":
    sys.exit(main())
