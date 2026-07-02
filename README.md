# I Ching · The Book of Changes

A small AI-powered I Ching oracle. Ask a question, cast the coins (real three-coin
method, all 64 King Wen hexagrams + changing lines), and get a plain-language reading.
Built to ship fast and test interest — a mirror for thinking, not a prediction.

Stack: React + Vite frontend · one Vercel serverless function that proxies the Anthropic
API (so your key stays server-side) · Vercel Web Analytics.

---

## Run it locally

```bash
npm install
cp .env.example .env.local      # then paste your real key into .env.local
```

Get an API key at https://console.anthropic.com.

Two ways to run:

- `npm run dev` — fast frontend preview. The casting/coins work, but **"Read this
  hexagram" will fail locally**, because that calls the serverless function and
  `vite dev` doesn't run Vercel functions. This is expected.
- `vercel dev` — runs frontend **and** the `/api/interpret` function together, so the
  reading works locally too. (Needs the Vercel CLI: `npm i -g vercel`.)

If you just want to confirm the reading works, the simplest path is to deploy.

---

## Deploy (GitHub → Vercel)

1. Push this folder to a new GitHub repo.
2. On vercel.com → **Add New → Project** → import the repo. Vercel auto-detects Vite;
   no build settings to change.
3. Before (or right after) the first deploy: **Settings → Environment Variables** →
   add `ANTHROPIC_API_KEY` with your real key. Redeploy if you added it after.
4. **Settings → Analytics → enable Web Analytics** (free). Pageviews start flowing.
5. Done — you have a live URL.

The `/api` folder is deployed as a serverless function automatically; nothing to wire.

---

## What you can see in the dashboard

Vercel **Web Analytics** (free tier) shows: visitors, page views, where they came from
(you'll see your X traffic here), and which countries. That answers "how many people
looked at it."

For **behaviour** — how many actually cast, read, and shared — the code already fires
custom events via `track()`:

- `cast` — someone cast the coins
- `read` — someone asked for an interpretation
- `share` — someone made a share card

Note: custom events show up on Vercel's Pro plan. On the free plan you still get all the
pageview/visitor/referrer data. If you want full funnels (saw page → cast → read → shared,
with drop-off at each step) on a free tier, add **PostHog** later — generous free events,
made exactly for this. That's an upgrade for once you have traffic, not a launch blocker.

The two numbers worth watching first: **how many cast**, and **how many cast a second time**.
Repeat use is the signal that there's something here worth deepening (memory, follow-up
questions, a paywall) — before that, hold off adding features.

---

## Cost

Each reading is one Anthropic API call. Default model is `claude-sonnet-4-6` (good quality
for the reading). To cut cost to near-zero while testing, change `MODEL` at the top of
`api/interpret.js` to `claude-haiku-4-5-20251001`.

---

## Make sharing look good on X

Drop a `1200×630` image at `public/og-image.png` (create a `public/` folder). The Open
Graph tags in `index.html` already point to `/og-image.png`, so your link will show a card
when posted. Until then it falls back gracefully.

---

## Files

```
api/interpret.js   serverless proxy → Anthropic (holds the key)
src/iching.js      casting + all 64 hexagrams + King Wen resolution
src/card.js        canvas share-card + Web Share / download
src/App.jsx        the UI
src/main.jsx       React entry
index.html         entry + SEO/OG tags
```

Built by @Dam200_.
