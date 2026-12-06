import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Cake, Compass, Sparkles } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import LandingPage from './components/LandingPage.jsx';
import UserSetupPage from './components/UserSetupPage.jsx';
import UniverseSelectorPage from './components/UniverseSelectorPage.jsx';
import BirthdayRoomPage from './components/BirthdayRoomPage.jsx';
import InviteFriendsPanel from './components/InviteFriendsPanel.jsx';
import Hero from './components/Hero.jsx';
import RouteCheckpoints from './components/RouteCheckpoints.jsx';
import AgeStatistics from './components/AgeStatistics.jsx';
import GenerationCard from './components/GenerationCard.jsx';
import BirthdayCountdown from './components/BirthdayCountdown.jsx';
import FloatingCard3D from './components/FloatingCard3D.jsx';
import Footer from './components/Footer.jsx';
import CanvasFallbackBoundary from './components/CanvasFallbackBoundary.jsx';
import { useGlobalPointerParallax, useViewportProfile } from './hooks/useSpatialMotion.js';
import { calculateExactAge, formatBirthDate } from './utils/ageCalculator.js';
import { calculateBirthdayCountdown } from './utils/birthdayCountdown.js';
import { detectGeneration } from './utils/generationDetector.js';
import { buildRouteCheckpoints } from './utils/timeStatistics.js';
import { getThemeById } from './data/themes.js';
import {
  createBirthdayRoom,
  getStoredHostToken,
  loadBirthdayRoom,
  submitBirthdayWish,
  updateBirthdayRoom,
} from './services/roomService.js';

const JourneyWorld3D = lazy(() => import('./components/JourneyWorld3D.jsx'));

function parsePathRoute(pathname) {
  const match = pathname.match(/^\/birthday\/([^/?#]+)/);
  if (match) {
    return { view: 'room', urlRoomId: decodeURIComponent(match[1]) };
  }
  if (pathname === '/age') return { view: 'age', urlRoomId: null };
  if (pathname === '/journey') return { view: 'journey', urlRoomId: null };
  if (pathname === '/universes') return { view: 'universes', urlRoomId: null };
  if (pathname === '/room') return { view: 'room', urlRoomId: null };
  if (pathname === '/invite') return { view: 'invite', urlRoomId: null };
  return { view: 'home', urlRoomId: null };
}

function toIsoDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function App() {
  const initialRoute = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parsePathRoute(window.location.pathname)
        : { view: 'home', urlRoomId: null },
    []
  );

  const [activeView, setActiveView] = useState(initialRoute.view);
  const [userProfile, setUserProfile] = useState(null);
  const [birthDate, setBirthDate] = useState(null);
  const [formSeed, setFormSeed] = useState(null);
  const [activeRoom, setActiveRoom] = useState(null);
  const [hostToken, setHostToken] = useState(null);
  const [isGuest, setIsGuest] = useState(Boolean(initialRoute.urlRoomId));
  const [isGuestPreview, setIsGuestPreview] = useState(false);
  const [syncMode, setSyncMode] = useState('local-demo');
  const [roomLoadError, setRoomLoadError] = useState('');
  const [previewThemeId, setPreviewThemeId] = useState('galaxy-world');
  const [showSetupPrompt, setShowSetupPrompt] = useState(false);

  const [now, setNow] = useState(() => new Date());
  const [shareStatus, setShareStatus] = useState('');
  const [revealStep, setRevealStep] = useState(0);

  const { device, reducedMotion } = useViewportProfile();
  useGlobalPointerParallax(device === 'desktop' && !reducedMotion);

  const scrollProgressRef = useRef(0);
  const formRef = useRef(null);

  const navigateView = useCallback(
    (viewId, customPath = null) => {
      setShowSetupPrompt(false);
      setActiveView(viewId);
      const pathMap = {
        home: '/',
        age: '/age',
        journey: '/journey',
        universes: '/universes',
        room: activeRoom ? `/birthday/${encodeURIComponent(activeRoom.id)}` : '/room',
        invite: '/invite',
      };
      const nextPath = customPath || pathMap[viewId] || '/';
      if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
        window.history.pushState({ viewId }, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [activeRoom, reducedMotion]
  );

  // Handle browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const parsed = parsePathRoute(window.location.pathname);
      setActiveView(parsed.view);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Load room if opened via /birthday/:roomId invite URL
  useEffect(() => {
    const { urlRoomId } = initialRoute;
    if (!urlRoomId) return;

    let cancelled = false;
    (async () => {
      const result = await loadBirthdayRoom(urlRoomId, window.location.search);
      if (cancelled) return;
      if (!result.room) {
        setRoomLoadError(
          'This birthday room could not be found. It may exist only on the host device in Local Demo Mode.'
        );
        setIsGuest(true);
        return;
      }
      const storedToken = getStoredHostToken(result.room.id);
      setActiveRoom(result.room);
      setHostToken(storedToken);
      setIsGuest(!storedToken);
      setSyncMode(result.mode);
      setRoomLoadError('');
    })();

    return () => {
      cancelled = true;
    };
  }, [initialRoute]);

  // Live 1-second timer when age/journey/room is active
  useEffect(() => {
    if (!birthDate && !activeRoom) return undefined;
    setNow(new Date());
    const intervalId = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(intervalId);
  }, [birthDate, activeRoom]);

  // Sequential checkpoint reveal in Life Journey view
  useEffect(() => {
    if (activeView !== 'journey' || !birthDate) {
      setRevealStep(0);
      return undefined;
    }
    if (reducedMotion) {
      setRevealStep(5);
      return undefined;
    }
    setRevealStep(1);
    const timers = [2, 3, 4, 5].map((step, idx) =>
      window.setTimeout(() => setRevealStep(step), (idx + 1) * 220)
    );
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [activeView, birthDate, reducedMotion]);

  // Scroll progress tracking for JourneyWorld3D camera flight
  useEffect(() => {
    if (activeView !== 'journey') {
      scrollProgressRef.current = 0;
      return undefined;
    }
    const updateScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgressRef.current =
        docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [activeView, birthDate]);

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

  const handleSetupExploreAge = (profile) => {
    setUserProfile(profile);
    setBirthDate(profile.birthDate);
    setFormSeed({ year: profile.year, month: profile.month, day: profile.day });
    setPreviewThemeId(profile.themeId);
    setShowSetupPrompt(false);
    navigateView('age');
  };

  const handleSetupCreateRoom = async (profile) => {
    setUserProfile(profile);
    setBirthDate(profile.birthDate);
    setFormSeed({ year: profile.year, month: profile.month, day: profile.day });
    setPreviewThemeId(profile.themeId);
    setShowSetupPrompt(false);

    const created = await createBirthdayRoom({
      hostName: profile.name,
      birthDateIso: toIsoDate(profile.birthDate),
      avatarDataUrl: profile.avatarDataUrl,
      themeId: profile.themeId,
    });
    setActiveRoom(created.room);
    setHostToken(created.hostToken);
    setSyncMode(created.mode);
    setIsGuest(false);
    setIsGuestPreview(false);
    navigateView('room', `/birthday/${encodeURIComponent(created.room.id)}`);
  };

  const handleSelectUniverse = async (themeId) => {
    setPreviewThemeId(themeId);
    const theme = getThemeById(themeId);

    if (activeRoom && !isGuest) {
      const updated = await updateBirthdayRoom(
        activeRoom.id,
        {
          themeId,
          cakeConfig: {
            ...activeRoom.cakeConfig,
            ribbonColor: theme.defaultCake.ribbonColor,
            decorationColor: theme.defaultCake.decorationColor,
          },
        },
        hostToken
      );
      setActiveRoom(updated.room);
      setSyncMode(updated.mode);
      navigateView('room', `/birthday/${encodeURIComponent(updated.room.id)}`);
      return;
    }

    if (userProfile) {
      await handleSetupCreateRoom({ ...userProfile, themeId });
      return;
    }

    // No profile yet -> open setup pre-seeded with this selected theme
    setUserProfile((prev) => ({ ...(prev || {}), themeId }));
    setShowSetupPrompt(true);
    navigateView('age');
  };

  const handleStartJourneyInline = (validatedDate, rawValues) => {
    setBirthDate(validatedDate);
    setFormSeed(rawValues);
    setUserProfile((prev) => ({
      name: prev?.name || 'Explorer',
      birthDate: validatedDate,
      year: rawValues.year,
      month: rawValues.month,
      day: rawValues.day,
      themeId: prev?.themeId || previewThemeId,
      avatarDataUrl: prev?.avatarDataUrl || null,
    }));
    setNow(new Date());
    setShareStatus('');
    window.setTimeout(() => {
      document.getElementById('my-journey')?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 120);
  };

  const handleRoomUpdate = async (updates) => {
    if (updates?.__previewGuest) {
      setIsGuestPreview(true);
      return;
    }
    if (!activeRoom || isGuest) return;
    const res = await updateBirthdayRoom(activeRoom.id, updates, hostToken);
    setActiveRoom(res.room);
    setSyncMode(res.mode);
  };

  const handleWishSubmit = async (wishPayload) => {
    if (!activeRoom) return;
    const res = await submitBirthdayWish(activeRoom.id, wishPayload);
    setActiveRoom(res.room);
    setSyncMode(res.mode);
  };

  const handleShareJourney = async () => {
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
        await navigator.share({ title: 'My GenFinder 3D Life Journey', text: summaryText });
        setShareStatus('Shared successfully');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
        setShareStatus('Copied journey summary');
      }
    } catch {
      // Ignore share cancellation
    }
    window.setTimeout(() => setShareStatus(''), 3000);
  };

  const handleExternalRoomSync = useCallback((synced) => {
    setActiveRoom(synced);
  }, []);

  const effectiveGuestView = isGuest || isGuestPreview;

  return (
    <>
      {/* 3D Cosmic Route World runs behind Journey view, or ambient cosmic backdrop otherwise */}
      <div className="gf-space-canvas-layer" aria-hidden="true">
        <div className="gf-nebula-glow gf-nebula-left" />
        <div className="gf-nebula-glow gf-nebula-right" />
        {activeView === 'journey' && (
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
        )}
      </div>

      <div className="gf-app-shell">
        <Navbar
          activeView={activeView}
          onNavigate={(view) => {
            if (view === 'home' && effectiveGuestView) {
              setIsGuest(false);
              setIsGuestPreview(false);
            }
            navigateView(view);
          }}
          isGuest={effectiveGuestView}
          hostName={activeRoom?.hostName}
          syncMode={syncMode}
        />

        <main style={{ flex: 1 }}>
          {activeView === 'home' && (
            <LandingPage
              selectedThemeId={previewThemeId}
              onGetStarted={() => {
                setShowSetupPrompt(true);
                navigateView('age');
              }}
              onExploreAge={() => {
                setShowSetupPrompt(!birthDate);
                navigateView('age');
              }}
              onCreateRoom={() => {
                if (activeRoom && !isGuest) {
                  navigateView('room');
                } else {
                  setShowSetupPrompt(true);
                  navigateView('age');
                }
              }}
              onSelectThemePreview={(themeId) => {
                setPreviewThemeId(themeId);
                navigateView('universes');
              }}
            />
          )}

          {activeView === 'age' && (
            <>
              {!birthDate || showSetupPrompt ? (
                <UserSetupPage
                  initialProfile={
                    userProfile || {
                      themeId: previewThemeId,
                      year: formSeed?.year,
                      month: formSeed?.month,
                      day: formSeed?.day,
                    }
                  }
                  onExploreAge={handleSetupExploreAge}
                  onCreateRoom={handleSetupCreateRoom}
                />
              ) : (
                <section className="gf-age-explorer-page">
                  <div className="gf-container">
                    <FloatingCard3D maxTilt={1.5} style={{ marginBottom: '1.75rem' }}>
                      <div className="gf-room-welcome-row">
                        <div>
                          <span className="gf-holo-chip">
                            <Sparkles size={13} />
                            Age &amp; Generation Explorer
                          </span>
                          <h1 className="gf-chapter-title" style={{ marginTop: '0.45rem' }}>
                            {userProfile?.name ? `${userProfile.name}'s Life in Numbers` : 'Your Life in Numbers'}
                          </h1>
                          <p style={{ margin: '0.2rem 0 0', color: '#94a3b8' }}>
                            Born {formatBirthDate(birthDate)}
                          </p>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                          <button
                            type="button"
                            className="gf-secondary-btn"
                            onClick={() => setShowSetupPrompt(true)}
                          >
                            Edit Details
                          </button>
                          <button
                            type="button"
                            className="gf-secondary-btn"
                            onClick={() => navigateView('journey')}
                          >
                            <Compass size={15} />
                            Open 3D Life Journey
                          </button>
                          <button
                            type="button"
                            className="gf-primary-btn"
                            style={{ width: 'auto', height: 42, padding: '0 1.15rem', fontSize: '0.9rem' }}
                            onClick={() => {
                              if (activeRoom) {
                                navigateView('room');
                              } else if (userProfile) {
                                handleSetupCreateRoom(userProfile);
                              }
                            }}
                          >
                            <Cake size={16} />
                            {activeRoom ? 'Open Birthday Room' : 'Create Birthday Room'}
                          </button>
                        </div>
                      </div>
                    </FloatingCard3D>

                    <AgeStatistics birthDate={birthDate} now={now} />
                    <GenerationCard birthDate={birthDate} />
                    <BirthdayCountdown
                      birthDate={birthDate}
                      now={now}
                      countdownData={countdown}
                      onEditBirthday={() => setShowSetupPrompt(true)}
                      onReset={() => {
                        setBirthDate(null);
                        setShowSetupPrompt(true);
                      }}
                      onShare={handleShareJourney}
                      shareStatus={shareStatus}
                    />
                  </div>
                </section>
              )}
            </>
          )}

          {activeView === 'journey' && (
            <>
              <Hero
                initialValues={formSeed}
                onStartJourney={handleStartJourneyInline}
                formRef={formRef}
                hasJourney={Boolean(birthDate)}
                onScrollToJourney={() =>
                  document.getElementById('my-journey')?.scrollIntoView({
                    behavior: reducedMotion ? 'auto' : 'smooth',
                    block: 'start',
                  })
                }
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
                    onEditBirthday={() =>
                      document.getElementById('home')?.scrollIntoView({
                        behavior: reducedMotion ? 'auto' : 'smooth',
                      })
                    }
                    onReset={() => {
                      setBirthDate(null);
                      setFormSeed({ year: '', month: '', day: '' });
                      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
                    }}
                    onShare={handleShareJourney}
                    shareStatus={shareStatus}
                  />
                </div>
              )}
            </>
          )}

          {activeView === 'universes' && (
            <UniverseSelectorPage
              activeThemeId={activeRoom?.themeId}
              initialPreviewId={previewThemeId}
              onSelectTheme={handleSelectUniverse}
            />
          )}

          {activeView === 'room' && (
            <>
              {roomLoadError ? (
                <section className="gf-setup-section">
                  <div className="gf-container" style={{ maxWidth: 640 }}>
                    <FloatingCard3D>
                      <h2 className="gf-chapter-title" style={{ fontSize: '1.5rem' }}>
                        Birthday Room Unavailable
                      </h2>
                      <p style={{ color: '#cbd5e1', margin: '0.75rem 0 1.25rem' }}>{roomLoadError}</p>
                      <button
                        type="button"
                        className="gf-primary-btn"
                        onClick={() => {
                          setRoomLoadError('');
                          setIsGuest(false);
                          navigateView('home', '/');
                        }}
                      >
                        Create Your Own Birthday Universe
                      </button>
                    </FloatingCard3D>
                  </div>
                </section>
              ) : activeRoom ? (
                <BirthdayRoomPage
                  room={activeRoom}
                  isGuest={effectiveGuestView}
                  isGuestPreview={isGuestPreview}
                  onExitGuestPreview={() => setIsGuestPreview(false)}
                  onUpdateRoom={handleRoomUpdate}
                  onSubmitWish={handleWishSubmit}
                  onExternalRoomSync={handleExternalRoomSync}
                />
              ) : (
                <UserSetupPage
                  initialProfile={userProfile || { themeId: previewThemeId }}
                  onExploreAge={handleSetupExploreAge}
                  onCreateRoom={handleSetupCreateRoom}
                />
              )}
            </>
          )}

          {activeView === 'invite' && (
            <section className="gf-setup-section">
              <div className="gf-container" style={{ maxWidth: 820 }}>
                {activeRoom && !effectiveGuestView ? (
                  <>
                    <div className="gf-chapter-header" style={{ marginBottom: '1.75rem' }}>
                      <span className="gf-pill-badge">Share Your Celebration</span>
                      <h1 className="gf-chapter-title">Invite Friends &amp; Family</h1>
                      <p className="gf-chapter-sub">
                        Send your unique link so loved ones can enter {activeRoom.hostName}&apos;s 3D birthday universe and leave wishes.
                      </p>
                    </div>
                    <InviteFriendsPanel
                      room={activeRoom}
                      syncMode={syncMode}
                      onPreviewGuestView={() => {
                        setIsGuestPreview(true);
                        navigateView('room', `/birthday/${encodeURIComponent(activeRoom.id)}`);
                      }}
                    />
                  </>
                ) : (
                  <UserSetupPage
                    initialProfile={userProfile || { themeId: previewThemeId }}
                    onExploreAge={handleSetupExploreAge}
                    onCreateRoom={handleSetupCreateRoom}
                  />
                )}
              </div>
            </section>
          )}
        </main>

        {!(activeView === 'room' && activeRoom && !roomLoadError) && <Footer />}
      </div>
    </>
  );
}
