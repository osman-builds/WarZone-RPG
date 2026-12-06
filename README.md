# WarZone RPG

A Call of Duty-style RPG browser game built with Next.js 15, Tailwind CSS, and shadcn/ui. No API keys or external services required — everything runs client-side.

## Features

- **Mission Generator** — Generates unique missions based on your level, location, and chosen difficulty (pure code, no AI API)
- **Live Combat System** — Scout areas, engage enemies, take damage, and earn kills
- **XP & Levelling** — Gain XP from actions, level up and increase max health
- **Score Tracking** — Session scores saved to localStorage leaderboard
- **Combat Log** — Real-time action history feed
- **Player Callsign** — Set your operator name before deploying

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:9002](http://localhost:9002).

## Deployment (Vercel)

1. Push to GitHub
2. Import the repo in Vercel
3. Deploy — no environment variables needed

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS + shadcn/ui |
| State | React Context |
| Persistence | localStorage (scores) |
| Language | TypeScript |
