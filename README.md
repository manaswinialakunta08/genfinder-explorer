# GenFinder 3D — Personalized 3D Birthday Celebration & Life Journey Platform

**GenFinder 3D** is an interactive 3D web platform built with **React**, **Vite**, **Three.js**, **React Three Fiber**, **Drei**, and an optional **Node.js + Express + Socket.IO** backend. Users can discover their exact calendar age and generation, travel along a cosmic 3D life journey road, choose from six interactive 3D birthday universes, customize their personal 3D birthday cake room, invite friends via unique links, collect birthday wishes on a floating wish wall, and celebrate together.

> **Privacy & Honesty:** Age and life-journey calculations run 100% locally in the browser. When the optional Express + Socket.IO backend (`npm run server` + `VITE_API_URL`) is not running, the room, wish wall, and invite features operate in a clearly labeled **Local Demo Mode** using `localStorage` and `BroadcastChannel`.

---

## Core Platform Capabilities

1. **Landing Page & Interactive Hero Preview**
   - Hero headline (*"Your Birthday. Your Universe. Your Celebration."*) with live 3D universe previews, **Get Started**, **Explore Your Age**, and **Create Birthday Room** actions, theme previews, and a 3-step overview.
2. **Birthday Details & User Setup (`UserSetupPage.jsx`)**
   - Collects **Name**, **Date of Birth** (Birth Year from `1900`, Month, Date with leap-year and future-date validation), **Optional Profile Picture** (local `FileReader` preview), and **Preferred Birthday Theme** (open to everyone with no gender assumptions).
3. **Six Interactive 3D Birthday Universes (`BirthdayUniverseScene3D.jsx` & `themes.js`)**
   - **Superhero Universe** — Twilight skyline, red & blue lighting, and original web-inspired geometric arches.
   - **Dream Garden** — Pastel flower gardens, animated fluttering 3D butterflies, and glowing fairy lights.
   - **Fantasy Kingdom** — Enchanted 3D castle spires, floating islands, and orbiting golden stars.
   - **Galaxy World** — Ringed planets, stars, cosmic nebulae, and space-themed celebration lighting.
   - **Luxury Celebration** — Black and champagne-gold gala stage with metallic pillars and warm spotlights.
   - **Pastel Paradise** — Soft pastel sky island with floating 3D balloon clusters and cozy arches.
4. **Personal 3D Birthday Room & Cake Celebration (`BirthdayRoomPage.jsx`, `CustomizableCake3D.jsx`)**
   - Personalized welcome banner (`"Happy Birthday, {Name}! Welcome to your universe."`).
   - Host-only room customizer: **Cake Design** (`Classic 3-Tier`, `Royal Crown Tier`, `Cosmic Orbit Ring`, `Modern Sculpted`), **Frosting Color**, **Ribbon Color**, **Decoration Color**, **Number of Candles (`1–12`)**, **Birthday Message**, and **Background Universe**.
   - Interactive celebration controls: **Celebrate Now** (lights candles + triggers 3D confetti explosion), **Blow Out / Light Candles**, **Cut Cake** (animated slice), **Birthday Music** (Web Audio API chime synthesizer), and **Auto Spin**.
5. **Invite Links, Guest Access & Wish Wall (`InviteFriendsPanel.jsx`, `BirthdayWishWall.jsx`)**
   - Unique shareable URLs (`/birthday/<room-id>`), copy-link button, WhatsApp share link, and Web Share API support.
   - Guest view hides all host customization controls and allows friends/family to submit wishes without registration (with validation, duplicate filtering, and spam rate-limiting).
6. **Preserved Age Explorer, Generation Portal & 3D Life Journey**
   - Calendar-accurate age (`Years`, `Months`, `Days`), live elapsed time (`Months`, `Days`, `Hours`, `Minutes`, `Seconds` estimated from midnight), `HAPPY BIRTHDAY!` celebration state, and Feb 29 -> Feb 28 handling.
   - Generation classification covering **Silent Generation** (`1945` and earlier, preserving the `1945` boundary), **Baby Boomers** (`1946–1964`), **Generation X** (`1965–1980`), **Millennials** (`1981–1996`), **Generation Z** (`1997–2012`), **Generation Alpha** (`2013–2024`), and **Generation Beta** (`2025+`).
   - Winding 3D cosmic road (`JourneyWorld3D.jsx`) with 5 illustrative checkpoints, **`YOU ARE HERE`** beacon, Generation Portal, and Final Birthday Destination.

---

## Project Structure

```text
GenFinder/
├── index.html
├── package.json
├── vite.config.js
├── server/
│   ├── index.js                      # Express REST API + Socket.IO real-time room server
│   └── store.js                      # JSON room persistence, sanitization & public projection
├── src/
│   ├── App.jsx                       # Client-side routing, state & guest access controller
│   ├── main.jsx
│   ├── data/
│   │   └── themes.js                 # 6 Birthday Universe configs & cake presets
│   ├── services/
│   │   └── roomService.js            # API/Socket.IO client with Local Demo fallback
│   ├── components/
│   │   ├── AgeStatistics.jsx
│   │   ├── AnimatedNumber.jsx
│   │   ├── BirthdayCountdown.jsx
│   │   ├── BirthdayForm.jsx
│   │   ├── BirthdayRoomPage.jsx
│   │   ├── BirthdayScene3D.jsx
│   │   ├── BirthdayWishWall.jsx
│   │   ├── CanvasFallbackBoundary.jsx
│   │   ├── CustomizableCake3D.jsx
│   │   ├── FloatingCard3D.jsx
│   │   ├── Footer.jsx
│   │   ├── GenerationCard.jsx
│   │   ├── GenerationScene3D.jsx
│   │   ├── Hero.jsx
│   │   ├── InviteFriendsPanel.jsx
│   │   ├── JourneyWorld3D.jsx
│   │   ├── LandingPage.jsx
│   │   ├── Navbar.jsx
│   │   ├── RouteCheckpoints.jsx
│   │   ├── UniverseSelectorPage.jsx
│   │   ├── UserSetupPage.jsx
│   │   └── themes/
│   │       └── BirthdayUniverseScene3D.jsx
│   ├── hooks/
│   │   └── useSpatialMotion.js
│   ├── styles/
│   │   ├── global.css
│   │   └── responsive.css
│   └── utils/
│       ├── ageCalculator.js
│       ├── birthdayAudio.js
│       ├── birthdayCountdown.js
│       ├── generationDetector.js
│       └── timeStatistics.js
└── tests/
    └── calculations.test.mjs
```

---

## Running Locally

### Frontend Only (Local Demo Mode)

```bash
npm install
npm run dev
```

### Full-Stack Real-Time Mode (Frontend + Express/Socket.IO Backend)

1. Start the backend server (default port `4000`):

   ```bash
   npm run server
   ```

2. Start Vite pointing `VITE_API_URL` to the backend:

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
