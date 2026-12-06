# WarZone RPG

A tactical browser RPG built with Next.js 15 and Three.js. No downloads, no API keys, no backend — runs entirely in your browser. The battlefield is a live 3D WebGL scene with animated soldier characters patrolling around you while you manage missions, combat, and your operator stats through a glassmorphic HUD.

---

## What it actually looks like

When you open the game you get a full-screen Three.js battlefield rendered in WebGL:

- Uneven terrain with a gold tactical grid overlay
- 7 animated soldier figures (3 friendly, 4 enemy) walking patrol routes, turning, stopping, holding their rifles
- 500 gold dust particles drifting upward
- 3 holographic wireframe rings floating and rotating
- Distant red explosion pulses
- A camera that slowly orbits the whole scene with smooth lerp movement
- Scanline overlay + edge vignette for a tactical monitor feel

The HUD panels float in front of that scene with `backdrop-blur` and CSS 3D perspective tilts.

---

## Gameplay

### Starting out
Enter your operator callsign on the landing page (2–20 characters). That name persists through the session and appears on the leaderboard.

### The HUD (left column)
- **Health bar** — starts at 100, turns red below 30. Increases by 10 each time you level up.
- **XP bar** — fills toward next level threshold (100 XP, then ×1.5 each level). Levelling up raises your max health.
- **Stats grid** — Rank, Location, Kills, Score
- **Gear list** — starts with Standard Issue Rifle + Kevlar Vest. Hard missions at higher levels add items (Tactical Vest, Sniper Rifle, Night Vision Goggles, Heavy Explosive Launcher)
- **Current Mission** — shows objective, estimated time, and reward. Complete Mission button awards score + XP and clears the slot.

### Actions (right column — Actions tab)

| Action | What it does |
|---|---|
| **Scout Area** | Picks one of 5 locations randomly (Abandoned Factory, Ruined Village, Mountain Pass, Coastal Docks, Dense Forest). Updates your current location. Awards +10 XP, +50 score. Opens a scout report with enemy count and intel. 3-second cooldown. |
| **Engage Enemy** | Only available after scouting. Rolls hit chance of `0.6 + level × 0.05` per enemy. Each hit: +1 kill, +25 XP, +100 score. Each miss: 5–20 damage to you. Destructive toast if health drops below 30. |
| **Rest & Recover** | Heals 30% of max health. Awards +5 XP. Disabled at full health. 5-second cooldown. |
| **Check Inventory** | Opens a dialog with your gear badges and a stats summary (level, kills, score, XP). |
| **Generate New Mission** | Switches to Mission HQ tab. |

### Mission HQ (right column — Mission HQ tab)
Fill in a situation report (10–500 chars) and pick a difficulty. The generator picks from:
- **Easy** — 7 possible objectives, 10–20 min ETA, XP = 50 + level×20, score = 200 + level×50
- **Medium** — 7 objectives, 20–35 min, XP = 150 + level×20, score = 500 + level×50
- **Hard** — 7 objectives, 40–60 min, XP = 300 + level×20, score = 1000 + level×50

Objectives are flavoured with your current location (e.g. "in the rugged terrain near Mountain Pass"). No AI, no API call — 600–1000ms simulated delay, then instant.

### Combat Log
Every action writes a timestamped entry with colour-coded severity: `[INFO]` grey, `[OK]` green, `[WARN]` yellow, `[ALRT]` red. Keeps the last 50 entries. Keys are monotonically incrementing (never duplicate).

### Scores page
Saves top 10 scores to `localStorage` under key `warzone_rpg_scores`. Deduplicates by callsign — only the highest score per name is kept. Shows gold/silver/bronze rank icons. You can save your current session score or clear the board.

---

## 3D Characters

The soldiers are fully procedural — zero external model files. Each one is built from Three.js primitives:

```
Head:  helmet (BoxGeometry) + face box + gold visor strip (MeshBasicMaterial, opacity 0.5)
Neck:  CylinderGeometry
Torso: BoxGeometry  — olive #2d3f2d (friendly) or dark red #3f2020 (enemy)
Arms:  upper arm box → elbow Group pivot → forearm box → glove box
Legs:  upper leg box → knee Group pivot → shin box → boot box (offset forward)
Rifle: stock box + barrel cylinder + scope box — attached to right forearm
```

Walk cycle per frame:
- Legs swing ±0.5 rad opposite phase at 8 Hz
- Knees bend on the downstroke (`max(0, swing) × 0.4`)
- Arms counter-swing (right arm stays raised holding rifle)
- Body bobs with `|sin|` of walk cycle
- Torso leans 6° forward while walking
- Idle: head sways ±0.08 rad, subtle breathing in arms

Patrol AI: each soldier follows a list of `Vector3` waypoints at a fixed speed, smooth `lerp` rotation toward target (factor 0.12/frame), pauses 1.5–3.5 seconds at each waypoint before moving on. No two soldiers share a phase offset so they never walk in lockstep.

**Friendly patrol routes** (olive):
1. Front perimeter sweep — `(-8,10) → (-2,8) → (4,10) → (8,7)`
2. Centre-left loop — `(-6,4) → (-10,0) → (-6,-4) → (-2,0)`
3. Right flank — `(6,5) → (10,0) → (8,-5) → (5,0)`

**Enemy patrol routes** (dark red):
1. Far left corner — `(-14,-6) → (-10,-10) → (-6,-6) → (-10,-2)`
2. Rear centre — `(-3,-14) → (3,-16) → (8,-12) → (2,-10)`
3. Right rear — `(10,-6) → (14,-10) → (10,-14) → (6,-10)`
4. Lone sniper — `(-1,-18) → (4,-20) → (0,-22)` (slow, 1.1 units/s)

---

## Running locally

```bash
git clone https://github.com/osman-builds/WarZone-RPG.git
cd WarZone-RPG
npm install
npm run dev
```

Open [http://localhost:9002](http://localhost:9002). No `.env` file needed.

---

## Deploying to Vercel

```bash
# Option A — Vercel dashboard
# 1. vercel.com/new → Import Git Repository → osman-builds/WarZone-RPG → Deploy
# No environment variables required.

# Option B — CLI
npm i -g vercel
vercel login
vercel --prod
```

`vercel.json` is already committed. Vercel will auto-detect Next.js 15.

---

## Project structure

```
src/
├── app/
│   ├── layout.tsx          # Orbitron + GeistMono fonts, GameProvider wrapper
│   ├── globals.css         # CSS vars, scanlines, 3D perspective utilities, animations
│   ├── page.tsx            # → LandingPage
│   ├── game/page.tsx       # → GameLayout
│   ├── scores/page.tsx     # localStorage leaderboard
│   └── icon.svg            # Custom skull+crosshair favicon
│
├── components/game/
│   ├── BattlefieldScene.tsx   # Three.js WebGL scene — terrain, lights, soldiers, particles
│   ├── SoldierCharacter.ts    # Procedural articulated soldier + walk cycle + patrol AI
│   ├── Scene3DCanvas.tsx      # SSR-safe dynamic wrapper for BattlefieldScene
│   ├── WarZoneLogo.tsx        # Custom SVG skull+crosshair logo + Orbitron wordmark
│   ├── GameHeader.tsx         # Sticky header with logo + active-route nav
│   ├── GameLayout.tsx         # 3D-perspective HUD grid layout
│   ├── LandingPage.tsx        # Cinematic landing with 3D scene + callsign input
│   ├── StatusDisplay.tsx      # Health/XP bars, stats grid, active mission panel
│   ├── ActionMenu.tsx         # Scout/Engage/Rest/Inventory actions + dialogs
│   ├── MissionGeneratorForm.tsx  # Mission config form
│   └── GameLog.tsx            # Timestamped combat log feed
│
├── contexts/
│   └── GameContext.tsx     # Global state: PlayerStats, Mission, LogEntry[], all actions
│
└── ai/flows/
    └── generate-mission.ts # Pure-code mission generator — no API
```

---

## Stack

| | |
|---|---|
| Framework | Next.js 15.2.3 (App Router, Turbopack) |
| 3D engine | Three.js r169 |
| UI components | shadcn/ui (Radix UI primitives) |
| Styling | Tailwind CSS 3.4 + custom CSS animations |
| Fonts | Orbitron (brand/HUD), Geist Mono (body) |
| Forms | react-hook-form + zod |
| State | React Context + useRef |
| Persistence | localStorage (scores only) |
| Language | TypeScript 5 |
| Deploy target | Vercel (zero config) |
