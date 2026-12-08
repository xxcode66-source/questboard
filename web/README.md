# Questboard Web Frontend

Modern Next.js web frontend for Questboard bounty board on Gno.land.

## Features

- 🎪 Tavern-themed landing page
- 📱 Responsive design (mobile-first)
- 🎨 Tailwind CSS styling
- ⚡ Next.js 14 with TypeScript
- 🔗 Integration ready with Gno.land

## Setup

### 1. Install Dependencies

```bash
cd web
npm install
```

### 2. Configure Environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your Gno.land RPC endpoint:

```env
NEXT_PUBLIC_GNO_RPC=https://rpc.onyx.testnets.gno.land:443
NEXT_PUBLIC_GNO_CHAIN_ID=onyx-1
NEXT_PUBLIC_GNOWEB_URL=https://gnoweb.onyx.testnets.gno.land
NEXT_PUBLIC_BOARD_PATH=gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board
```

### 3. Run Locally

```bash
npm run dev
```

Visit http://localhost:3000

## Build & Deploy

### Local Build

```bash
npm run build
npm start
```

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Or connect your GitHub repo to Vercel for automatic deployments.

### Deploy to Other Platforms

```bash
npm run build
# Output in .next/ and exported static files
```

## Project Structure

```
web/
├── pages/
│   ├── _app.tsx          # App wrapper
│   └── index.tsx         # Landing page
├── styles/
│   └── globals.css       # Global styles + Tailwind
├── public/               # Static assets
├── package.json
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## Usage

### Display Bounties

The landing page will show:
- Project overview
- Key features
- How it works (step-by-step)
- Quick deployment guide
- Links to Gno.land resources

### Add More Pages

Create new files in `pages/`:

```bash
pages/bounties.tsx   # List of bounties
pages/leaderboard.tsx # Top builders
pages/about.tsx       # About Questboard
```

## Technologies

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Vercel** - Deployment

## Connected to Smart Contract

The frontend connects to Questboard smart contract on Gno.land:

- **Package**: `gno.land/p/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/escrow`
- **Realm**: `gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board`
- **Testnet**: Onyx (onyx-1)
- **RPC**: https://rpc.onyx.testnets.gno.land:443

View on gnoweb:
https://gnoweb.onyx.testnets.gno.land/r/g15wuuukdm97pu2u9ukpjs6yss96we6zncyvn4rs/questboard/board

## License

MIT License - see LICENSE in root directory
