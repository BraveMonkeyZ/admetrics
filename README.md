# AdMetrics - Free Marketing Calculators

Free CPM, CPC, and CTR calculator for digital marketers. Built with Next.js 14.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploy

Push to GitHub, then import to Vercel:

1. Create a new repository on GitHub
2. Push this folder to the repo
3. Go to vercel.com and click "New Project"
4. Import the GitHub repo
5. Click "Deploy"

## Before Deployment

Update the canonical URL in `app/layout.tsx` from `https://yoursite.com/` to your real domain.
Update sitemap URL in `app/sitemap.ts` and `app/robots.ts`.

## Tech Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- Plain CSS (no Tailwind to keep it lightweight)
