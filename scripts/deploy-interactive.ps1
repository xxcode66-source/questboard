# Interactive deployment for Questboard (Windows / PowerShell).
# The key must already exist in gnokey (`gnokey add questboard`) and be
# funded via https://faucet.gno.land. gnokey prompts for the password
# itself; this script never handles passwords or private keys.
# Namespace: on Gno.land you can only deploy under your own address
# (or a GNS name you own), so $Namespace defaults to the deployer's
# bech32 address.
param(
    [string]$KeyName = "questboard",
    [string]$ChainId = "onyx-1",
    [string]$RpcUrl = "https://rpc.onyx.testnets.gno.land:443",
    [string]$Namespace = "g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs"
)

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent $ScriptDir

if (-not (Get-Command gnokey -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: gnokey not found. Install Gno first: https://docs.gno.land" -ForegroundColor Red
    exit 1
}
$keys = gnokey list
if ($keys -notmatch $KeyName) {
    Write-Host "ERROR: Key '$KeyName' not found. Run: gnokey add $KeyName" -ForegroundColor Red
    exit 1
}

Write-Host "Deploying escrow package..." -ForegroundColor Green
gnokey maketx addpkg -max-deposit="100000000ugnot" `
  -pkgdir="$ProjectRoot\p\questboard\escrow" -pkgpath="gno.land/p/$Namespace/questboard/escrow" `
  -remote="$RpcUrl" -chainid="$ChainId" -gas-fee="100000ugnot" -gas-wanted="30000000" $KeyName
if ($LASTEXITCODE -ne 0) { Write-Host "ERROR: Failed to deploy escrow" -ForegroundColor Red; exit 1 }

Write-Host "Deploying board realm..." -ForegroundColor Green
gnokey maketx addpkg -max-deposit="100000000ugnot" `
  -pkgdir="$ProjectRoot\r\questboard\board" -pkgpath="gno.land/r/$Namespace/questboard/board" `
  -remote="$RpcUrl" -chainid="$ChainId" -gas-fee="100000ugnot" -gas-wanted="60000000" $KeyName
if ($LASTEXITCODE -ne 0) { Write-Host "ERROR: Failed to deploy board" -ForegroundColor Red; exit 1 }

Write-Host "DEPLOYMENT COMPLETE" -ForegroundColor Green
Write-Host "View on gnoweb: https://gnoweb.onyx.testnets.gno.land/r/$Namespace/questboard/board"
