# DANGER — Neon Arcade Arena

A fast-paced, zero-dependency 2D cyberpunk neon kart-battle arcade game built with HTML5 Canvas, CSS, and vanilla JavaScript.

> No brakes. Cross their trail to win. Touch the central DANGER zone and explode.

## Features

- **Core Gameplay**: Continuous forward motion with snappy drift steering, capped `90px` trails with sharp end-caps, Best-of-5 match format (first to 3) with 90s timer + overtime pressure, sudden death tie-breakers, and single-death elimination guard.
- **Combat & Pickups**: Active single-skill slot (`Space` / `Shift` / `Enter`) with straight-line Rockets (Arrow / Triple / Burst) and Bombs (larger blast radius), plus passive Shield (timer ring + 1-hit shatter absorb) and Turbo Boost pickups.
- **5 Playable Maps**: *Neon Grid*, *Pinball Alley*, *Split Arena*, *Speedway Oval*, and *Four Rooms* — each with distinct procedural floor textures, neon themes, boost pads, obstacles, and central DANGER zone geometry synced between the Lobby preview and Arena.
- **Modes**: `1P vs AI` (multi-ray look-ahead rival with Chill / Arcade / Lethal tuning) and `LOCAL 2P`, plus Profile stats, Coin economy, and Friends drawer persisted in `localStorage`.
- **Garage & 360° Viewer**: 5 sculpted procedural karts (*Pulse MK1*, *Cyber Viper*, *Apex Interceptor*, *Phantom Hex*, *Nova Titan*) with live previews and a dedicated spotlight 360° viewer modal.
- **Broadcast Presentation**:
  - Staggered `"PRASUN PRESENTS"` splash screen with 2s depth-entry reveal, instant skip (`Space` / `Enter` / click), and safe-boot recovery timers.
  - Pre-match ritual: focused trio walk-in → locked handshake close-up & clasp → broadcast crowd cut-away & running pan → half-and-half split-screen mechanical door boarding → post-boarding visible Referee whistle synced to `3-2-1-GO!`.
  - DPR-aware cached 4-side packed stadium crowd with 3-state offscreen animation bank (`calm` / `wave` / `frenzy`).
  - Post-match finale: winning driver exit, spaced Referee party-popper burst, Cameraman DSLR aim & shutter flash, winner re-boarding + free-drive victory lap (with unobstructed corner timer/skip pill before the summary board).
- **Procedural Web Audio Engine**: Original F-minor Lobby drill/synth beat, UI hover/click/confirm SFX, LFO-modulated stadium ambience, handshake cheer/applause, cut-away surge, boost/overtake/takedown spikes, descending `"ooh"` gasp on DANGER hits, 3-wave victory roar, latch clicks, party popper, and DSLR shutter — all synced to Mute/Unmute.

## Controls

- **1P vs AI**: `A` / `D` or `←` / `→` to steer · `Space` for active skill · `R` to reset
- **Local 2P**: Blue (`A` / `D` + `Space`) · Red (`←` / `→` + `Shift` / `Enter`)
- **Splash / Cutscenes / Victory Lap**: `Space` / `Enter` / click to skip

## Run Locally

### Windows One-Click Launcher
Double-click `launch-danger.bat` (or run it from Command Prompt / PowerShell). It checks Node.js, installs `ws` into `node_modules` if missing, detects port `8080` conflicts, starts `server.js` (unified HTTP preview on `http://127.0.0.1:8080` + 1v1 WebSocket server on `ws://localhost:8080`) in a minimized window, and opens the game in your default browser.

> **Maintenance note:** Whenever default ports, environment variables (`PORT`, `HOST`, `DANGER_WS_URL`), dependencies, or server filenames change, update `launch-danger.bat` (and this section) to keep startup in sync.

### Manual Command
```bash
npm install --prefix . --no-save ws
node server.js
```

Then open [http://127.0.0.1:8080](http://127.0.0.1:8080) (WebSocket relay runs on `ws://localhost:8080`).

## Project Structure

- `index.html` — Layout, Lobby, HUD, modals, and inline splash failsafe
- `style.css` — Neon arcade styling, splash choreography, Garage/Lobby UI, and compact overlays
- `net1v1.js` — Lazy `DangerNet1v1` WebSocket client for `ONLINE 1v1` rooms
- `server.js` — Unified Node.js static HTTP preview + 2-player WebSocket relay server
- `game.js` — Game loop, physics, AI, map renderer, 5-kart renderers, stadium crowd bank, broadcast cinematics, and procedural Web Audio engine
- `launch-danger.bat` — Windows one-click launcher for `server.js` (HTTP + WS) and browser preview
