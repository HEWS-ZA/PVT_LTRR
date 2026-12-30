# A Private Letter

A mobile-first, single-page interactive letter designed for one person—set in a candlelit 2am plum/wine atmosphere with a 3D-opening maroon leather book, aged parchment paper, and dark purple ink animated with `anime.js`.

- **Stack**: React + TypeScript + Vite + Tailwind CSS + anime.js
- **Privacy**: No backend, no database, no `localStorage`, no analytics, no environment variables required, and no sound or audio of any kind. Includes `noindex, nofollow` headers and `robots.txt` so search engines don't index it.

---

## Customizing the Letter

All copy lives in **`src/letter.ts`**, separated from UI components:

- Edit `paragraphs` (three sections), `signature`, or the gate messages (`gatePrompt`, `gateEmptyError`, etc.).
- You can optionally use `{nickname}` to insert the name typed at the gate, and inline tokens (`[heart]`, `[tulip]`, `[lily]`, `[raindrop]`, `[drop]`, `[sweat]`) if you ever want custom ink icons inside text.

---

## Running Locally

Requires Node.js 18+:

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

To run checks and test the production build locally:

```bash
npm run lint
npx tsx --test src/utils/letterParser.test.ts src/utils/motion.test.ts
npm run build
npm run preview
```

---

## Deploying to Vercel

This project includes a ready-to-use `vercel.json` (Vite build, SPA rewrite, asset caching, and `noindex` headers). **No environment variables are needed.**

### Option A: Vercel Dashboard (Recommended)

1. Push this project to a **private** GitHub, GitLab, or Bitbucket repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel automatically reads `vercel.json` (`npm install`, `npm run build`, output directory `dist`).
4. Leave Environment Variables empty and click **Deploy**.

### Option B: Vercel CLI

```bash
npm install -g vercel
vercel
vercel --prod
```
