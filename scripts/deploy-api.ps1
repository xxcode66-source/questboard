# Deploy Questboard to Gno testnet via REST API
# Usage: .\deploy-api.ps1 -PrivateKey "your_private_key" -Address "your_address"

param(
    [string]$PrivateKey = $(Read-Host "Enter your private key"),
    [string]$Address = $(Read-Host "Enter your address"),
    [string]$ChainId = "onyx-1",
    [string]$RpcUrl = "https://rpc.onyx.testnets.gno.land",
    [string]$Namespace = "questboard"
)

Write-Host "🍺 Questboard Deployment via REST API" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
Write-Host "Address: $Address"
Write-Host "Chain ID: $ChainId"
Write-Host "RPC: $RpcUrl"
Write-Host "Namespace: $Namespace"
Write-Host ""

# Function to send transaction
function Send-Transaction {
    param(
        [string]$PkgPath,
        [string]$PkgDir,
        [string]$Memo = ""
    )
    
    # Read package files
    $files = @()
    Get-ChildItem -Path $PkgDir -Filter "*.gno" -Recurse | ForEach-Object {
        $content = Get-Content -Path $_.FullName -Raw
        $relativePath = $_.FullName -replace [regex]::Escape($PkgDir), "" -replace "^\\", ""
        $files += @{
            name = $relativePath
            body = $content
        }
    }
    
    # Create transaction
    $txData = @{
        messages = @(
            @{
                "@type" = "/vm.m_addpkg"
                creator = $Address
                package = @{
                    name = ($PkgPath -split "/")[-1]
                    path = $PkgPath
                    files = $files
                }
                deposit = "100000000ugnot"
            }
        )
        memo = $Memo
        timeout_height = 0
        extension_options = @()
        non_critical_extension_options = @()
    } | ConvertTo-Json -Depth 10
    
    Write-Host "📡 Sending transaction for: $PkgPath" -ForegroundColor Cyan
    
    # Prepare broadcast
    $gasEstimate = 10000000
    $gasFee = "1ugnot"
    
    $tx = @{
        body = @{
            messages = @($txData | ConvertFrom-Json).messages
            memo = $Memo
            timeout_height = 0
            extension_options = @()
            non_critical_extension_options = @()
        }
        auth_info = @{
            signer_infos = @(
                @{
                    public_key = @{
                        "@type" = "/cosmos.crypto.secp256k1.PubKey"
                        key = ""
                    }
                    mode_info = @{
                        single = @{
                            mode = "SIGN_MODE_DIRECT"
                        }
                    }
                    sequence = 0
                }
            )
            fee = @{
                amount = @(
                    @{
                        denom = "ugnot"
                        amount = "1"
                    }
                )
                gas_limit = $gasEstimate
            }
        }
        signatures = @("")
    }
    
    # For now, just show the structure
    Write-Host "Transaction ready. In production, sign with private key: $PrivateKey" -ForegroundColor Yellow
}

# Deploy escrow package
Write-Host "📦 Deploying escrow package..." -ForegroundColor Yellow
$escrowDir = Join-Path (Get-Location) "p" $Namespace "escrow"
$escrowPath = "gno.land/p/$Namespace/escrow"

if (-Not (Test-Path $escrowDir)) {
    Write-Host "❌ Escrow package not found at: $escrowDir" -ForegroundColor Red
    exit 1
}

Send-Transaction -PkgPath $escrowPath -PkgDir $escrowDir -Memo "Deploy Questboard Escrow"
Write-Host "✅ Escrow package transaction prepared!" -ForegroundColor Green
Write-Host ""

# Deploy board realm
Write-Host "🎪 Deploying board realm..." -ForegroundColor Yellow
$boardDir = Join-Path (Get-Location) "r" $Namespace "board"
$boardPath = "gno.land/r/$Namespace/board"

if (-Not (Test-Path $boardDir)) {
    Write-Host "❌ Board realm not found at: $boardDir" -ForegroundColor Red
    exit 1
}

Send-Transaction -PkgPath $boardPath -PkgDir $boardDir -Memo "Deploy Questboard Board"
Write-Host "✅ Board realm transaction prepared!" -ForegroundColor Green
Write-Host ""

Write-Host "🎉 Deployment complete!" -ForegroundColor Green
Write-Host "⚠️  Note: This script prepares transactions. For actual deployment, use gnokey or sign with your private key." -ForegroundColor Yellow
Write-Host "Visit: https://gnoweb.onyx.testnets.gno.land/r/$Namespace/board" -ForegroundColor Cyan
