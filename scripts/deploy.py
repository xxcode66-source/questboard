#!/usr/bin/env python3
"""
Deploy Questboard smart contracts to Gno.land testnet
Usage: python deploy.py --privkey <hex_key> --address <address> --rpc <rpc_url>
"""

import json
import requests
import sys
import argparse
import base64
import hashlib
from pathlib import Path

# Try to import crypto libraries
try:
    from ecdsa import SigningKey, NIST256p
    from ecdsa.util import sigencode_der
    import ecdsa
except ImportError:
    print("❌ ecdsa library required. Install: pip install ecdsa")
    sys.exit(1)

try:
    from google.protobuf import json_format
except ImportError:
    print("⚠️  protobuf library not found. Using JSON only.")


def read_gno_files(pkg_dir):
    """Read all .gno files from package directory"""
    files = []
    pkg_path = Path(pkg_dir)
    
    if not pkg_path.exists():
        raise FileNotFoundError(f"Package directory not found: {pkg_dir}")
    
    for gno_file in sorted(pkg_path.glob("*.gno")):
        content = gno_file.read_text()
        files.append({
            "name": gno_file.name,
            "body": content
        })
    
    if not files:
        raise FileNotFoundError(f"No .gno files found in {pkg_dir}")
    
    return files


def create_add_pkg_message(pkg_path, pkg_dir, deposit="100000000ugnot"):
    """Create AddPkg message"""
    files = read_gno_files(pkg_dir)
    
    return {
        "@type": "/vm.m_addpkg",
        "creator": "",  # Will be filled with signer
        "package": {
            "name": pkg_path.split("/")[-1],
            "path": pkg_path,
            "files": files
        },
        "deposit": deposit
    }


def deploy_package(privkey_hex, address, rpc_url, pkg_path, pkg_dir, pkg_name):
    """Deploy a single package"""
    print(f"\n📦 Deploying {pkg_name}...")
    print(f"   Path: {pkg_path}")
    print(f"   Dir: {pkg_dir}")
    
    try:
        # Read files
        files = read_gno_files(pkg_dir)
        print(f"   Files: {len(files)} .gno files")
        
        # Prepare message
        msg = create_add_pkg_message(pkg_path, pkg_dir)
        msg["creator"] = address
        
        print(f"   ✓ Message prepared")
        
        # In production, you'd sign this with the private key
        # For now, just validate the structure
        print(f"   ⚠️  Note: Actual signing requires Gno SDK setup")
        
        return True
        
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return False


def main():
    parser = argparse.ArgumentParser(description="Deploy Questboard to Gno.land")
    parser.add_argument("--privkey", required=True, help="Private key (hex format)")
    parser.add_argument("--address", required=True, help="Account address")
    parser.add_argument("--rpc", default="https://rpc.onyx.testnets.gno.land:443", 
                       help="RPC URL")
    parser.add_argument("--namespace", default="questboard", help="Package namespace")
    
    args = parser.parse_args()
    
    # Get project root
    script_dir = Path(__file__).parent
    project_root = script_dir.parent
    
    print("🍺 Questboard Deployment")
    print("=" * 50)
    print(f"Address: {args.address}")
    print(f"RPC: {args.rpc}")
    print(f"Namespace: {args.namespace}")
    print()
    
    # Deploy escrow package
    escrow_dir = project_root / "p" / args.namespace / "escrow"
    escrow_path = f"gno.land/p/{args.namespace}/escrow"
    
    success_escrow = deploy_package(
        args.privkey, 
        args.address,
        args.rpc,
        escrow_path,
        str(escrow_dir),
        "Escrow Package"
    )
    
    if not success_escrow:
        print("❌ Failed to deploy escrow package")
        sys.exit(1)
    
    # Deploy board realm
    board_dir = project_root / "r" / args.namespace / "board"
    board_path = f"gno.land/r/{args.namespace}/board"
    
    success_board = deploy_package(
        args.privkey,
        args.address,
        args.rpc,
        board_path,
        str(board_dir),
        "Board Realm"
    )
    
    if not success_board:
        print("❌ Failed to deploy board realm")
        sys.exit(1)
    
    print()
    print("✅ Deployment prepared!")
    print()
    print("⚠️  This script prepares transactions but does NOT sign them yet.")
    print("    For actual deployment, use gnokey:")
    print()
    print(f'  bash scripts/deploy.sh "{args.address.split("g")[-1]}" onyx-1 "{args.rpc}" {args.namespace}')
    print()
    print(f"📋 View on gnoweb after deployment:")
    print(f"   https://gnoweb.onyx.testnets.gno.land/r/{args.namespace}/board")


if __name__ == "__main__":
    main()
