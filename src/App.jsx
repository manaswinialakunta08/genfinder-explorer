import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import RouteCheckpoints from './components/RouteCheckpoints.jsx';
import AgeStatistics from './components/AgeStatistics.jsx';
import GenerationCard from './components/GenerationCard.jsx';
import BirthdayCountdown from './components/BirthdayCountdown.jsx';
import Footer from './components/Footer.jsx';
import CanvasFallbackBoundary from './components/CanvasFallbackBoundary.jsx';
import { useGlobalPointerParallax, useViewportProfile } from './hooks/useSpatialMotion.js';
import { calculateExactAge, formatBirthDate } from './utils/ageCalculator.js';
import { calculateBirthdayCountdown } from './utils/birthdayCountdown.js';
import { detectGeneration } from './utils/generationDetector.js';
import { buildRouteCheckpoints } from './utils/timeStatistics.js';

const JourneyWorld3D = lazy(() => import('./components/JourneyWorld3D.jsx'));

export default function App() {
  const [birthDate, setBirthDate] = useState(null);
  const [formSeed, setFormSeed] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const [shareStatus, setShareStatus] = useState('');
  const [revealStep, setRevealStep] = useState(0);
  const [activeSection, setActiveSection] = useState('home');

  const { device, reducedMotion } = useViewportProfile();
  useGlobalPointerParallax(device === 'desktop' && !reducedMotion);

  const scrollProgressRef = useRef(0);
  const formRef = useRef(null);

  // Live 1-second timer for elapsed time & countdown
  useEffect(() => {
    if (!birthDate) return undefined;
    setNow(new Date());
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [birthDate]);

  // Sequential checkpoint & portal reveal animation when Start My Journey is clicked
  useEffect(() => {
    if (!birthDate) {
      setRevealStep(0);
      return undefined;
    }

    if (reducedMotion) {
      setRevealStep(5);
      return undefined;
    }

    setRevealStep(1);
    const timers = [2, 3, 4, 5].map((step, idx) =>
      window.setTimeout(() => {
        setRevealStep(step);
      }, (idx + 1) * 220)
    );

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [birthDate, reducedMotion]);

  // Track continuous scroll progress for 3D camera flight + active nav section
  useEffect(() => {
    const updateScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgressRef.current = docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;

      const sectionIds = ['home', 'my-journey', 'my-generation', 'birthday-countdown'];
      let current = 'home';
      const triggerY = window.innerHeight * 0.4;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= triggerY) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [birthDate]);

  const dateKey = birthDate
    ? `${birthDate.getFullYear()}-${birthDate.getMonth()}-${birthDate.getDate()}-${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`
    : '';

  const routeData = useMemo(() => {
    if (!birthDate) return { checkpoints: [], youAreHereT: 0.16 };
    return buildRouteCheckpoints(birthDate, now);
  }, [birthDate, dateKey]);

  const countdown = useMemo(() => {
    if (!birthDate) return null;
    return calculateBirthdayCountdown(birthDate, now);
  }, [birthDate, now]);

  const scrollToSection = useCallback(
    (sectionId) => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [reducedMotion]
  );

  const handleStartJourney = (validatedDate, rawValues) => {
    setBirthDate(validatedDate);
    setFormSeed(rawValues);
    setNow(new Date());
    setShareStatus('');

    window.setTimeout(() => {
      scrollToSection('my-journey');
    }, 120);
  };

  const handleEditBirthday = () => {
    scrollToSection('home');
    window.setTimeout(() => {
      formRef.current?.querySelector('select')?.focus();
    }, 450);
  };

  const handleReset = () => {
    setBirthDate(null);
    setFormSeed({ year: '', month: '', day: '' });
    setShareStatus('');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleShare = async () => {
    if (!birthDate) return;
    const age = calculateExactAge(birthDate, now);
    const generation = detectGeneration(birthDate);
    const cd = calculateBirthdayCountdown(birthDate, now);

    const summaryText = [
      `GenFinder 3D — My Life Journey`,
      `Birth Date: ${formatBirthDate(birthDate)}`,
      `Exact Age: ${age.years} years, ${age.months} months, ${age.days} days`,
      `Total Days Lived: ${age.totalDays.toLocaleString('en-US')}`,
      `Generation: ${generation.name} (${generation.rangeLabel})`,
      cd.isBirthdayToday
        ? `Birthday: HAPPY BIRTHDAY! Turning ${cd.turningAge} today!`
        : `Next Birthday: In ${cd.days} days (turning ${cd.turningAge})`,
    ].join('\n');

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'My GenFinder 3D Life Journey',
          text: summaryText,
        });
        setShareStatus('Shared successfully');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
        setShareStatus('Copied journey summary');
      } else {
        setShareStatus('Summary ready');
      }
    } catch (err) {
      if (err?.name !== 'AbortError' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
        setShareStatus('Copied journey summary');
      }
    }

    window.setTimeout(() => setShareStatus(''), 3200);
  };

  return (
    <>
      {/* Full-viewport 3D Cosmic Life Route */}
      <div className="gf-space-canvas-layer" aria-hidden="true">
        <div className="gf-nebula-glow gf-nebula-left" />
        <div className="gf-nebula-glow gf-nebula-right" />
        <CanvasFallbackBoundary fallback={<div />} loadingLabel="">
          <Suspense fallback={<div />}>
            <JourneyWorld3D
              scrollProgressRef={scrollProgressRef}
              journeyActive={Boolean(birthDate)}
              youAreHereT={routeData.youAreHereT}
              revealStep={birthDate ? revealStep : 0}
              device={device}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </CanvasFallbackBoundary>
      </div>

      <div className="gf-app-shell">
        <Navbar
          hasJourney={Boolean(birthDate)}
          activeSection={activeSection}
          onNavigate={scrollToSection}
        />

        <main style={{ flex: 1 }}>
          <Hero
            initialValues={formSeed}
            onStartJourney={handleStartJourney}
            formRef={formRef}
            hasJourney={Boolean(birthDate)}
            onScrollToJourney={() => scrollToSection('my-journey')}
          />

          {birthDate && (
            <div className="gf-route-track">
              <RouteCheckpoints checkpoints={routeData.checkpoints} revealStep={revealStep} />

              <AgeStatistics birthDate={birthDate} now={now} />

              <GenerationCard birthDate={birthDate} />

              <BirthdayCountdown
                birthDate={birthDate}
                now={now}
                countdownData={countdown}
                onEditBirthday={handleEditBirthday}
                onReset={handleReset}
                onShare={handleShare}
                shareStatus={shareStatus}
              />
            </div>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
}
