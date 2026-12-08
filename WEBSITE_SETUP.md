# Questboard Website Setup

Your Vercel website needs to be reconnected to this repository and rebuilt.

## 🔗 Connecting to Vercel

### Option 1: Automatic (Recommended)

1. Go to https://vercel.com
2. Connect your GitHub account
3. Select `xxcode66-source/questboard` repository
4. Framework: **Next.js** (should auto-detect)
5. Root Directory: **web** (or leave blank - Vercel will find it)
6. Click "Deploy"

Vercel will automatically:
- Detect Next.js from `web/package.json`
- Install dependencies
- Build the project
- Deploy to your URL

### Option 2: Manual via CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Navigate to repo
cd questboard

# Deploy
vercel --prod
```

## 🚀 Manual Deployment

If you want to build locally first:

```bash
cd web

# Install dependencies
npm install

# Build
npm run build

# Start production server locally
npm start
```

Then push to Vercel:

```bash
npm install -g vercel
vercel --prod
```

## ✅ After Deployment

Once deployed to Vercel:

1. Your website URL will be active (e.g., https://questboard-eight-sepia.vercel.app/)
2. It will show:
   - 🎪 Tavern-themed landing page
   - 📝 Project overview
   - 🎯 Features showcase
   - 📊 How it works
   - 🔗 Links to gnoweb and GitHub
   - 🚀 Deployment guide

## 🔧 Configuration

The website reads from these env vars in Vercel:

```
NEXT_PUBLIC_GNO_RPC=https://rpc.onyx.testnets.gno.land:443
NEXT_PUBLIC_GNO_CHAIN_ID=onyx-1
NEXT_PUBLIC_GNOWEB_URL=https://gnoweb.onyx.testnets.gno.land
NEXT_PUBLIC_BOARD_PATH=gno.land/r/questboard/board
```

These are optional (have defaults) - set them in Vercel Project Settings if needed.

## 📱 Website Features

- **Landing Page** (`pages/index.tsx`)
  - Project overview
  - 6 key features
  - How it works (4 steps)
  - Quick stats
  - Call-to-action buttons
  - Links to GitHub, Gno docs, gnoweb

- **Responsive Design**
  - Mobile-first approach
  - Tailwind CSS
  - Tavern-themed colors (amber/orange/brown)

- **Easy to Extend**
  - Add more pages in `pages/`
  - Modify styles in `styles/globals.css` or `tailwind.config.js`
  - Update content in `pages/index.tsx`

## 🎨 Customization

### Change Colors

Edit `web/tailwind.config.js`:

```js
theme: {
  extend: {
    colors: {
      amber: { ... },
      // Add custom colors
    },
  },
}
```

### Add More Pages

Create `web/pages/bounties.tsx`:

```tsx
export default function Bounties() {
  return <div>Your bounties page</div>;
}
```

Then navigate to `/bounties`

### Update Homepage

Edit `web/pages/index.tsx` and change the content, colors, or layout.

## 📚 Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Vercel Deployment](https://vercel.com/docs)
- [Gno.land Docs](https://docs.gno.land)

## ❓ Troubleshooting

**Website shows 404:**
- Check that `web/` folder is in the root
- Verify `web/package.json` and `web/pages/index.tsx` exist

**Build fails:**
- Check `web/package.json` for missing dependencies
- Ensure TypeScript config is correct (`web/tsconfig.json`)
- Clear `.next/` folder and rebuild

**Styling looks broken:**
- Verify Tailwind CSS is imported in `web/styles/globals.css`
- Check `web/pages/_app.tsx` imports styles
- Clear browser cache

## 🚀 Next Steps

1. **Connect to Vercel** (see above)
2. **Wait for deployment** (usually 2-3 minutes)
3. **Visit your URL** to see the website live
4. **Share with others**!

That's it! Your Questboard website is ready to go. 🍺
