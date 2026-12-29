# Ashen Wings Studio v2 — MLBB Tournament Control Hub

Upgraded v2 release of the Ashen Wings Studio Control Hub tailored for **Mobile Legends: Bang Bang (MLBB)** tournament broadcasts, featuring a molten-gold obsidian UI, live **Gold Economy & Lead Bar**, **5v5 Player Gold & 6-Slot Item Build Tracker**, **Turtle & Lord Objective Timers**, **Broadcast Event Triggers**, **2nd Admin / Helper Invites**, **OBS Browser Source Overlay**, and a live **UI & Overlay Customizer**.

## Quick Start

```bash
cd ashen-wings-v2
ADMIN_PASSWORD="your-secret-password" PORT=3000 npm start
```

- **Control Hub Sign-In:** `/control/` (also `/`)
- **OBS Broadcast Overlay:** `/overlay/` (add `?preview=1` for a solid background preview)

> Default local development password when `ADMIN_PASSWORD` is unset: `ashenwings`
> Default helper invite code for testing: `AW-HELPER-01`

## Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import **`devyrpx1m/aw`**.
2. Leave the **Framework Preset** as `Other` (handled automatically by `vercel.json` + `api/index.js`).
3. *(Optional)* Under **Environment Variables**, set `ADMIN_PASSWORD` (defaults to `ashenwings` if unset) and `SESSION_SECRET`.
4. Click **Deploy**, then open:
   - `https://<your-app>.vercel.app/control/` — Sign-In & MLBB Control Hub
   - `https://<your-app>.vercel.app/overlay/` — OBS Browser Source Overlay

## Features
- **Two-Tier Sign-In Parity:** Primary Admin (`POST /api/auth/login`) and 2nd Admin / Helper invite code or link (`POST /api/auth/invite`) with role permissions (`co-admin`, `operator`, `observer`).
- **MLBB Gold & Build Engine:** Auto-summed team gold from all 10 players or manual team gold override, real-time Gold Lead bar, and a searchable 50+ MLBB equipment picker for all 6 slots per player.
- **Turtle & Lord Timers:** 1-click `+Blue Turtle` / `+Red Turtle` and `+Blue Lord` / `+Red Lord` actions that increment counts, start respawn countdowns (`2:00` Turtle / `3:00` Lord), and trigger broadcast banners.
- **UI Customizer:** 5 esports theme presets, live color pickers, card geometry (`Chamfered`, `Sharp`, `Rounded`), density modes, scale slider, OBS overlay toggles, module reordering, and JSON preset export.
