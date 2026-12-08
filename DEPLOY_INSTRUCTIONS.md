# Deploy Questboard to Gno.land Onyx Testnet

Ada 3 cara untuk deploy. Pilih yang paling sesuai:

## Cara 1: Setup gno CLI di Windows (Recommended)

### Step 1: Install gno & gnokey

**Option A: Download Binary (Paling Cepat)**
1. Pergi ke https://github.com/gnolang/gno/releases
2. Download `gno-windows-amd64.zip` (paling baru)
3. Extract ke folder, misal `C:\gno`
4. Tambah ke PATH:
   - Buka Environment Variables (Win+X → System)
   - User Variables → New → Variable name: `GNO_HOME` → Value: `C:\gno`
   - Edit PATH → Tambah `C:\gno` atau `C:\gno\bin`
5. Buka PowerShell baru dan cek: `gno version`

**Option B: Build dari Source (Butuh Go)**
```powershell
# Install Go dari https://go.dev/dl terlebih dahulu
git clone https://github.com/gnolang/gno.git
cd gno/gnovm/cmd/gno
go install .
# gno akan install ke $GOPATH/bin, pastikan di PATH
```

### Step 2: Setup gnokey

Gnokey biasanya bundle dengan gno. Cek:
```powershell
gnokey --version
```

### Step 3: Siapkan Key untuk Testnet

```powershell
# Import key yang punya GNOT
gnokey add mykey --recover
# Paste seed phrase kamu

# Verify:
gnokey list
# Harus terlihat key "mykey" dengan address

# Optional: Cek balance
gnokey query auth account <your-address> --remote https://rpc.onyx.testnets.gno.land:443
```

### Step 4: Deploy Questboard

Dari folder project root:

```powershell
cd c:\Users\irgir\Downloads\Questboard

# Deploy ke testnet
bash scripts/deploy.sh mykey onyx-1 "https://rpc.onyx.testnets.gno.land:443" questboard
```

Tunggu beberapa menit, lalu cek di gnoweb:
```
https://gnoweb.onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board
```

---

## Cara 2: Gunakan Docker (Jika sudah install Docker Desktop)

```powershell
cd c:\Users\irgir\Downloads\Questboard

# Docker run dengan gno image
bash scripts/deploy-docker.sh mykey onyx-1 "https://rpc.onyx.testnets.gno.land:443" questboard
```

Pastikan Docker Desktop sudah running.

---

## Cara 3: Gunakan gnoweb Web UI (Tanpa CLI)

1. Pergi ke https://gnoweb.onyx.testnets.gno.land
2. Click "Deploy" atau "+ Add Package"
3. Upload package files:
   - Escrow package dari `p/questboard/escrow/*.gno`
   - Board realm dari `r/questboard/board/*.gno`
4. Set path: `gno.land/p/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/escrow` dan `gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board`
5. Connect wallet dan submit

---

## Troubleshooting

### "Package Not Found" di gnoweb
→ Smart contract belum di-deploy. Jalankan deploy command.

### "Insufficient balance"
→ Kamu butuh lebih banyak GNOT dari faucet: https://faucet.gno.land

### "Invalid key"
→ Pastikan key ada dengan `gnokey list`, dan seednya benar.

### "Connection refused"
→ RPC URL `https://rpc.onyx.testnets.gno.land:443` down? Coba HTTP: `http://rpc.onyx.testnets.gno.land:26657`

### Gas error
→ Naikkan gas limit di deploy command. Contoh:
```bash
bash scripts/deploy.sh mykey onyx-1 "https://rpc.onyx.testnets.gno.land:443" questboard
```
Edit `scripts/deploy.sh`, ubah `gaslimit="10000000"` jadi lebih besar.

---

## After Deployment

### View on gnoweb
```
https://gnoweb.onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board
```

### Test dengan Query

```bash
# Get board content
gnokey query eval gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board 'Render("")' \
  --remote https://rpc.onyx.testnets.gno.land:443
```

### Next: Connect Website Frontend

Edit `web/.env.local`:
```
NEXT_PUBLIC_GNO_RPC_URL=https://rpc.onyx.testnets.gno.land
NEXT_PUBLIC_GNO_CHAIN_ID=onyx-1
NEXT_PUBLIC_GNOWEB_URL=https://gnoweb.onyx.testnets.gno.land
NEXT_PUBLIC_BOARD_REALM=gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board
NEXT_PUBLIC_ESCROW_PACKAGE=gno.land/p/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/escrow
```

Lalu Next.js bisa query data live dari blockchain.

---

## Questions?

- Gno docs: https://docs.gno.land
- Testnet faucet: https://faucet.gno.land
- GitHub: https://github.com/xxcode66-source/questboard
