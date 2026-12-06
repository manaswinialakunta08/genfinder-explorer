# GenFinder 3D — Virtual Birthday Celebration Hall & Life Journey Platform

**GenFinder 3D** combines a calendar-accurate age & generation explorer, an interactive 3D Life Journey cosmic road, and a game-like **3D Virtual Birthday Celebration Hall** built with **React**, **Vite**, **Three.js**, **React Three Fiber**, **Drei**, and an optional **Node.js + Express + Socket.IO** multiplayer server.

> **Honest Multiplayer & Demo Mode:** When connected to the included Express + Socket.IO backend (`npm run server` + `VITE_API_URL`), real guests joining the same `/birthday/<room-id>` URL see live synchronized player movement, cake interactions, celebrations, and wishes. Without the backend running, the room operates in a clearly labeled **Demo Mode (AI Companions)** with browser `localStorage` persistence.

---

## What's Inside

1. **Game-Like 3D Virtual Birthday Celebration Hall (`src/components/hall/`)**
   - **Full Indoor 3D Architecture (`HallArchitecture.jsx`):** Spacious `30m × 24m` hall with coffered ceiling, 3 rotating chandeliers, glowing perimeter trim, dynamic `HAPPY BIRTHDAY, {HOST}!` banner (`CanvasTexture`), central illuminated cake stage, animated color-pulsing dance floor, 4 banquet tables with 16 chairs & gift centerpieces, interactive wall Wish Board, corner balloon bouquets, and ambient particles.
   - **Six Distinct 3D Theme Hall Worlds:** Switching themes transforms the actual 3D hall architecture, backdrop, props, and lighting (`Superhero Universe`, `Dream Garden`, `Fantasy Kingdom`, `Galaxy World`, `Luxury Celebration`, `Pastel Paradise`).
   - **Rigged GLB Human Characters (`RiggedAvatar.jsx` & `public/assets/models/celebration-avatar.glb`):** Locally bundled skeletal-rigged 3D human `.glb` model (`6 SkinnedMesh` parts + `15` bone hierarchy) with **7 skeletal `AnimationClip`s** (`Idle`, `Walking`, `Dancing`, `Clapping`, `Cheering`, `Waving`, `Celebrating`) driven by Drei `useAnimations` and `SkeletonUtils.clone`, plus a special crowned & sashed **Birthday Host Avatar** near the cake.
   - **Third-Person Controller & Collision Detection (`ThirdPersonController.jsx`, `hallLayout.js`, `TouchControlsHUD.jsx`):**
     - **Desktop:** `W / A / S / D` or Arrow keys to move, `Mouse Drag` to rotate camera, `Scroll` to zoom, `Space` to jump, `E` to interact with the Cake, Dance Floor, Wish Board, or Balloons.
     - **Mobile / Touch:** On-screen virtual joystick + Jump & Interact buttons.
     - **Collision Resolution:** Smooth sliding collision against walls, central cake pedestal, and banquet tables.

2. **Interactive Cake Celebrations, Invites & Wish Wall**
   - **Customizable 3D Cake (`CustomizableCake3D.jsx`, `Candle.jsx`):** Customize cake design, frosting/ribbon/decoration colors, and `1–12` candles, light or blow out candles, cut an animated slice, trigger **Celebrate Now** 3D confetti explosions, and toggle synthesized birthday music (`birthdayAudio.js`).
   - **Invite System & Guest Access (`InviteFriendsPanel.jsx`, `BirthdayWishWall.jsx`):** Shareable `/birthday/<room-id>` links, WhatsApp & Web Share support, Guest name modal without registration, host-only customizer protection (`x-host-token` + `403` enforcement), and spam-protected floating Birthday Wish Wall.

3. **Preserved Age Explorer, Generation Portal & 3D Life Journey**
   - Calendar-anchored exact age (`Years`, `Months`, `Days`), live second-by-second elapsed time, `HAPPY BIRTHDAY!` celebration mode, Feb 29 -> Feb 28 handling, generation classifications (`Silent Generation` 1945 & earlier through `Generation Beta` 2025+), and the curved 3D cosmic road (`JourneyWorld3D.jsx`).

---

## Project Structure

```text
GenFinder/
├── public/
│   └── assets/
│       ├── favicon.svg
│       └── models/
│           └── celebration-avatar.glb    # Rigged 3D human GLB with 7 animation clips
├── scripts/
│   └── generate-avatar-glb.mjs           # Generator for celebration-avatar.glb
├── server/
│   ├── index.js                          # Express REST + Socket.IO multiplayer server
│   └── store.js                          # JSON persistence & sanitization
├── src/
│   ├── App.jsx                           # Multi-view routing & state controller
│   ├── data/themes.js                    # 6 theme configs & cake presets
│   ├── services/roomService.js           # REST + Socket.IO client with Local Demo fallback
│   ├── components/
│   │   ├── hall/
│   │   │   ├── BirthdayHallScene3D.jsx   # Full 3D Virtual Hall Canvas & avatars
│   │   │   ├── HallArchitecture.jsx      # 3D indoor hall, chandeliers, tables, dance floor
│   │   │   ├── RiggedAvatar.jsx          # GLTF/SkeletonUtils avatar & animation mixer
│   │   │   ├── ThirdPersonController.jsx # WASD/mouse/zoom/jump/interact & collisions
│   │   │   ├── TouchControlsHUD.jsx      # Mobile joystick & touch buttons
│   │   │   └── hallLayout.js             # Obstacles, collision math & interactables
│   │   ├── themes/BirthdayUniverseScene3D.jsx
│   │   ├── BirthdayRoomPage.jsx          # Full-screen hall HUD, drawers & multiplayer sync
│   │   ├── Candle.jsx                    # Reusable animated 3D candle
│   │   ├── CustomizableCake3D.jsx        # Customizable cake, slice & 3D confetti
│   │   ├── CanvasFallbackBoundary.jsx    # WebGL check & runtime ErrorBoundary
│   │   ├── LandingPage.jsx
│   │   ├── UserSetupPage.jsx
│   │   ├── UniverseSelectorPage.jsx
│   │   ├── BirthdayWishWall.jsx
│   │   ├── InviteFriendsPanel.jsx
│   │   ├── JourneyWorld3D.jsx
│   │   ├── RouteCheckpoints.jsx
│   │   ├── AgeStatistics.jsx
│   │   ├── GenerationCard.jsx
│   │   ├── BirthdayCountdown.jsx
│   │   └── Navbar.jsx
│   ├── hooks/useSpatialMotion.js
│   ├── styles/{global.css,responsive.css}
│   └── utils/{ageCalculator.js,birthdayAudio.js,birthdayCountdown.js,generationDetector.js,timeStatistics.js}
└── tests/
    └── calculations.test.mjs
```

---

## Running Locally

### Frontend Only (Demo Mode with AI Companions)

```bash
npm install
npm run dev
```

### Full Multiplayer Mode (Frontend + Express/Socket.IO Server)

1. Start the multiplayer backend:

   ```bash
   npm run server
   ```

2. Start Vite pointing to the backend:

   ```bash
   # PowerShell
   $env:VITE_API_URL="http://localhost:4000"; npm run dev
   ```

### Testing & Production Build

```bash
npm test
npm run build
npm run preview
```
