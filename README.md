# GenFinder 3D — Interactive 3D Life Journey & Generation Explorer

**GenFinder 3D** is an interactive 3D web application built with **React**, **Vite**, **Three.js**, and **React Three Fiber** that transforms a user's date of birth into a futuristic cosmic route through their life. Instead of a static calculator or flat dashboard, users travel along a glowing curved 3D highway—passing illustrative life-stage checkpoints, a live **`YOU ARE HERE`** telemetry beacon, a connected **Generation Portal**, and a **Final Birthday Destination** featuring an interactive 3D birthday cake and real-time countdown.

> **Privacy First:** All date, age, countdown, and generational calculations execute 100% locally in the browser. Birth dates are never collected, stored, or transmitted.

---

## Highlights & Journey Experience

1. **Starting Portal (`#home`)**
   - Presents the cosmic starting portal (*"Every Life Has a Journey — Let's discover yours."*) with a floating holographic glass input panel.
   - Separate **Birth Year** (`1945` onwards), **Birth Month** (`January–December`), and **Birth Date** selectors with leap-year awareness, invalid-date rejection, and future-date prevention.
   - Clicking **Start My Journey** triggers a sequential checkpoint reveal and smoothly flies the 3D camera onto the glowing route.

2. **Winding 3D Cosmic Road & Checkpoints (`#my-journey`)**
   - Rendered continuously in WebGL via `JourneyWorld3D.jsx` with a curved `CatmullRomCurve3` road ribbon, glowing cyan/violet side rails, animated lane dashes, floating islands, portals, and starfields.
   - Maps five illustrative life-stage checkpoints directly to calendar years calculated from the submitted birth date:
     - **Checkpoint 1 — Birth:** Origin date & birth year.
     - **Checkpoint 2 — Childhood (`0–12 years`):** Calendar years covered with a playful 3D geometric cluster.
     - **Checkpoint 3 — Teenage Years (`13–19 years`):** Calendar years covered with a glowing dual-ring portal.
     - **Checkpoint 4 — Adulthood (`20–59 years`):** Calendar years covered with a futuristic 3D gateway.
     - **Checkpoint 5 — Later Life (`60+ years`):** Marked as a future milestone when applicable.

3. **Current Position — `YOU ARE HERE` (`#you-are-here`)**
   - Dynamic glowing light pillar and pulsing halo placed along the 3D road according to the user's exact age.
   - Displays exact calendar age (**Years, Months, Days**) alongside live-updating **Total Completed Years**, **Total Completed Months**, **Total Days Lived**, **Total Hours Lived**, **Total Minutes Lived**, and **Total Seconds Lived** (updating every second).

4. **Connected Generation Portal (`#my-generation`)**
   - Interactive 3D faceted crystal and counter-rotating orbital rings paired with cohort insights across standard ranges (`1945` Traditionalist / Silent Generation boundary, `1946–1964` Baby Boomers, `1965–1980` Generation X, `1981–1996` Millennials, `1997–2012` Generation Z, `2013–2024` Generation Alpha, `2025+` Generation Beta).
   - Framed with balanced non-stereotyping context and boundary-source disclaimers.

5. **Final Birthday Destination (`#birthday-countdown`)**
   - Features an interactive **3D Birthday Cake** (`BirthdayScene3D.jsx`) on a glowing rotating platform with multi-tier frosting, sprinkles, 7 candles with flickering flames, mouse-drag 360° orbit, auto-spin toggle, and **Blow Out / Relight** candle controls.
   - Live **`DAYS | HOURS | MINUTES | SECONDS`** countdown ticking every second, **`HAPPY BIRTHDAY!`** celebration mode on the user's birthday, and **Edit Birthday**, **Share Journey** (Web Share API + clipboard fallback), and **New Journey** controls.

---

## Calculation Methodology & Edge Cases

- **Calendar-Accurate Age:** Uses calendar-month anchoring (`addCalendarMonths` + UTC calendar-day differences in `src/utils/ageCalculator.js`) rather than dividing total days by 365, handling 28-, 29-, 30-, and 31-day months and DST transitions accurately.
- **Midnight Estimation Basis:** Because only the calendar date of birth is entered, hours, minutes, and seconds lived are estimates calculated starting at `00:00:00` local time on the birth date.
- **February 29 Birthdays:** Non-leap years default the annual birthday countdown to **February 28** while also noting the next true **February 29** leap-day observance (`src/utils/birthdayCountdown.js`).
- **Accessibility & Performance:** Heavy 3D scenes (`JourneyWorld3D`, `BirthdayScene3D`, `GenerationScene3D`) are code-split with `React.lazy` and `Suspense`, guarded by a WebGL capability check and `ErrorBoundary` (`CanvasFallbackBoundary.jsx`), tuned per viewport tier (Desktop / Tablet / Mobile), and respectful of `prefers-reduced-motion`.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **UI & Build** | React 19, Vite 7, JavaScript (ES Modules) |
| **3D Graphics** | Three.js, `@react-three/fiber`, `@react-three/drei` |
| **Icons & Styling** | `lucide-react`, modular CSS (`global.css`, `responsive.css`) |
| **Testing** | Node.js `node:assert/strict` test suite (`tests/calculations.test.mjs`) |
| **Companion Edition** | Python, Streamlit, Pandas, Plotly (`app.py` + root `.py` modules) |

---

## Project Structure

```text
GenFinder/
├── index.html                        # Vite entry HTML
├── package.json                      # Scripts & frontend dependencies
├── vite.config.js                    # Vite build & manual chunk splitting
├── public/
│   └── assets/
│       └── favicon.svg               # Vector brand mark
├── src/
│   ├── App.jsx                       # Route orchestration, scroll camera & timer sync
│   ├── main.jsx                      # React root mount
│   ├── components/
│   │   ├── AgeStatistics.jsx         # "YOU ARE HERE" beacon & live orbital telemetry
│   │   ├── AnimatedNumber.jsx        # Smooth rAF number counter animation
│   │   ├── BirthdayCountdown.jsx     # Final destination countdown & celebration UI
│   │   ├── BirthdayForm.jsx          # 3-field DOB selector & validation
│   │   ├── BirthdayScene3D.jsx       # Interactive 3D layered cake & candle flames
│   │   ├── CanvasFallbackBoundary.jsx# WebGL detection, ErrorBoundary & Suspense UI
│   │   ├── FloatingCard3D.jsx        # Perspective 3D hover tilt & levitation wrapper
│   │   ├── Footer.jsx                # Application footer
│   │   ├── GenerationCard.jsx        # Generation Portal readout & disclaimers
│   │   ├── GenerationScene3D.jsx     # 3D holographic cohort sculpture
│   │   ├── Hero.jsx                  # Starting Portal landing section
│   │   ├── JourneyWorld3D.jsx        # Full-viewport 3D cosmic road, portals & camera rig
│   │   ├── Navbar.jsx                # Section navigation (Home, My Journey, My Generation, Birthday Countdown)
│   │   └── RouteCheckpoints.jsx      # 5 winding life-stage checkpoints
│   ├── hooks/
│   │   └── useSpatialMotion.js       # Viewport tier, reduced-motion & pointer parallax hooks
│   ├── styles/
│   │   ├── global.css                # Cosmic theme, glassmorphism & 3D route styles
│   │   └── responsive.css            # Tablet & vertical mobile route rules
│   └── utils/
│       ├── ageCalculator.js          # DOB validation & calendar-anchored age math
│       ├── birthdayCountdown.js      # Next birthday countdown & Feb 29 handling
│       ├── generationDetector.js     # Generation classification (1945 onwards)
│       └── timeStatistics.js         # Elapsed time, leap days & route checkpoints
├── tests/
│   └── calculations.test.mjs         # Unit tests for dates, leap years, countdowns & checkpoints
├── app.py                            # Companion Streamlit dashboard edition
├── age_calculator.py                 # Python age logic (Streamlit edition)
├── birthday_countdown.py             # Python countdown logic (Streamlit edition)
├── generation_detector.py            # Python generation detector (Streamlit edition)
├── generation_insights.py            # Python insights helpers (Streamlit edition)
├── life_statistics.py                # Python life statistics (Streamlit edition)
├── data/generations.json             # Generational dataset (Streamlit edition)
├── assets/                           # Streamlit CSS & SVG assets
└── requirements.txt                  # Python dependencies (Streamlit edition)
```

---

## Getting Started (GenFinder 3D — React + Vite)

### Prerequisites

- **Node.js** `18+` (tested with Node `v24.x`) and **npm**

### Installation & Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your browser (typically `http://localhost:5173`).

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot reload |
| `npm test` | Run all calculation, validation, leap-year, countdown, and checkpoint unit tests |
| `npm run build` | Create an optimized production bundle in `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |

---

## Companion Streamlit Edition (Python)

The repository also includes the standalone Python/Streamlit dashboard edition in the root directory. To run it:

```bash
pip install -r requirements.txt
streamlit run app.py
```

---

## License

This project is intended for educational and personal exploration purposes. All generational boundaries are approximate and presented as broad demographic context rather than statements about any individual.
