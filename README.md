# GenFinder 3D — Interactive Age & Generation Explorer

**GenFinder 3D** is a modern, responsive React + Vite + Three.js web application where users enter their birth year, month, and date to explore their exact calendar age, live cumulative time statistics, next birthday countdown, generation classification, and interactive 3D visualizations.

## Technology Stack

- **Frontend:** React.js (Vite)
- **3D Rendering:** Three.js, React Three Fiber (`@react-three/fiber`), `@react-three/drei`
- **Icons & Styling:** `lucide-react`, modular CSS (`global.css` & `responsive.css`)
- **Calculations:** Pure client-side JavaScript (`Date`, leap-year & calendar-month anchoring — zero backend or data transmission)

## Key Features

- **Validated 3-Field Birth Date Input:** Separate Birth Year (1945 onwards), Birth Month (January–December), and Birth Date selectors with leap-year validation and future-date protection.
- **Exact Calendar Age & Live Time Statistics:** Calculates exact years, months, and days, plus total completed years, completed months, days, hours, minutes, and seconds lived (updating every second, estimated from midnight on the selected birth date).
- **Live Birthday Countdown:** Second-by-second countdown to the next birthday, `"Happy Birthday!"` celebration state, and safe February 29 handling (observed on February 28 in non-leap years).
- **Generation Classification (1945 Onwards):** Covers the 1945 Traditionalist / Silent Generation boundary, Baby Boomers (1946–1964), Generation X (1965–1980), Millennials / Generation Y (1981–1996), Generation Z (1997–2012), Generation Alpha (2013–2024), and Generation Beta (2025 onwards).
- **Interactive 3D Experiences:**
  - **3D Birthday Cake** with glowing animated candles, mouse-drag rotation, and candle toggle controls.
  - **3D Generation Emblem** tailored to the detected cohort.
  - **3D Life Journey Timeline** mapping milestones from birth year to present day.
  - **3D Hero Ambient Particles** with lightweight geometry that never blocks UI interactions.
  - **Graceful WebGL Fallback & Loading States** via `CanvasFallbackBoundary`.
- **Edit, Reset & Share:** Smoothly edit or reset your birth date, or share/copy your results via the Web Share API with clipboard fallback.

## Project Structure

```text
GenFinder/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── assets/
│       └── favicon.svg
├── src/
│   ├── components/
│   │   ├── AgeStatistics.jsx
│   │   ├── AnimatedNumber.jsx
│   │   ├── BirthdayCountdown.jsx
│   │   ├── BirthdayForm.jsx
│   │   ├── BirthdayScene3D.jsx
│   │   ├── CanvasFallbackBoundary.jsx
│   │   ├── FloatingCard3D.jsx
│   │   ├── Footer.jsx
│   │   ├── GenerationCard.jsx
│   │   ├── GenerationScene3D.jsx
│   │   ├── Hero.jsx
│   │   ├── HeroBackground3D.jsx
│   │   ├── JourneyWorld3D.jsx
│   │   ├── LifeTimeline.jsx
│   │   ├── LifeTimeline3D.jsx
│   │   ├── Navbar.jsx
│   │   └── RouteCheckpoints.jsx
│   ├── hooks/
│   │   └── useSpatialMotion.js
│   ├── utils/
│   │   ├── ageCalculator.js
│   │   ├── birthdayCountdown.js
│   │   ├── generationDetector.js
│   │   └── timeStatistics.js
│   ├── styles/
│   │   ├── global.css
│   │   └── responsive.css
│   ├── App.jsx
│   └── main.jsx
└── tests/
    └── calculations.test.mjs
```

## Installation & Running Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Testing & Production Build

```bash
npm test
npm run build
```
