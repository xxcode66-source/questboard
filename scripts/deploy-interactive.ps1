# Interactive deployment script for Questboard
# This creates a key and deploys to Gno.land testnet

param(
    [string]$Address = "g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs",
    [string]$ChainId = "onyx-1",
    [string]$RpcUrl = "https://rpc.onyx.testnets.gno.land:443",
    [string]$Namespace = "questboard"
)

Write-Host "Questboard Deployment to Gno.land Onyx Testnet" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Green
Write-Host "Address: $Address"
Write-Host "Chain ID: $ChainId"
Write-Host "RPC: $RpcUrl"
Write-Host "Namespace: $Namespace"
Write-Host ""

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent $ScriptDir

Write-Host "Checking gnokey..."
gnokey version

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: gnokey not found" -ForegroundColor Red
    exit 1
}

Write-Host "OK: gnokey is installed" -ForegroundColor Green
Write-Host ""

$KeyName = "questboard"

Write-Host "Checking for existing key: $KeyName"
gnokey list

Write-Host ""
Write-Host "If key doesn't exist, run:"
Write-Host "  gnokey add $KeyName"
Write-Host ""

Write-Host "Deploying Escrow Package..."
$pDir = Join-Path $ProjectRoot "p"
$nsDir = Join-Path $pDir $Namespace
$EscrowDir = Join-Path $nsDir "escrow"
$EscrowPath = "gno.land/p/$Namespace/escrow"

if (-not (Test-Path $EscrowDir)) {
    Write-Host "ERROR: Escrow package not found at: $EscrowDir" -ForegroundColor Red
    exit 1
}

echo "" | gnokey maketx addpkg -send="100000000ugnot" -pkgdir="$EscrowDir" -pkgpath="$EscrowPath" -remote="$RpcUrl" -chainid="$ChainId" -gas-fee="1ugnot" -gas-wanted="10000000" -insecure-password-stdin "$KeyName"

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to deploy escrow" -ForegroundColor Red
    exit 1
}

Write-Host "OK: Escrow deployed" -ForegroundColor Green
Write-Host ""

Write-Host "Deploying Board Realm..."
$rDir = Join-Path $ProjectRoot "r"
$rnsDir = Join-Path $rDir $Namespace
$BoardDir = Join-Path $rnsDir "board"
$BoardPath = "gno.land/r/$Namespace/board"

if (-not (Test-Path $BoardDir)) {
    Write-Host "ERROR: Board realm not found at: $BoardDir" -ForegroundColor Red
    exit 1
}

echo "" | gnokey maketx addpkg -send="100000000ugnot" -pkgdir="$BoardDir" -pkgpath="$BoardPath" -remote="$RpcUrl" -chainid="$ChainId" -gas-fee="1ugnot" -gas-wanted="10000000" -insecure-password-stdin "$KeyName"

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to deploy board" -ForegroundColor Red
    exit 1
}

Write-Host "OK: Board deployed" -ForegroundColor Green
Write-Host ""

Write-Host "DEPLOYMENT COMPLETE" -ForegroundColor Green
Write-Host "===================="
Write-Host ""
Write-Host "View on gnoweb:"
Write-Host "https://gnoweb.onyx.testnets.gno.land/r/$Namespace/board"
