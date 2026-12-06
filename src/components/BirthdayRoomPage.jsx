import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Cake,
  Flame,
  Info,
  Music,
  Palette,
  RotateCw,
  Scissors,
  Sliders,
  Sparkles,
  Users,
  VolumeX,
} from 'lucide-react';
import {
  ACCENT_COLOR_PRESETS,
  BIRTHDAY_THEMES,
  CAKE_COLOR_PRESETS,
  CAKE_DESIGNS,
  getThemeById,
} from '../data/themes.js';
import { calculateExactAge } from '../utils/ageCalculator.js';
import { calculateBirthdayCountdown } from '../utils/birthdayCountdown.js';
import { birthdayAudio } from '../utils/birthdayAudio.js';
import { connectRoomRealtime } from '../services/roomService.js';
import FloatingCard3D from './FloatingCard3D.jsx';
import InviteFriendsPanel from './InviteFriendsPanel.jsx';
import BirthdayWishWall from './BirthdayWishWall.jsx';
import { SceneLoadingFallback } from './CanvasFallbackBoundary.jsx';

const BirthdayUniverseScene3D = lazy(() => import('./themes/BirthdayUniverseScene3D.jsx'));

export default function BirthdayRoomPage({
  room,
  isGuest = false,
  isGuestPreview = false,
  onExitGuestPreview,
  onUpdateRoom,
  onSubmitWish,
  onExternalRoomSync,
}) {
  const [candlesLit, setCandlesLit] = useState(true);
  const [cutActive, setCutActive] = useState(false);
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);
  const [syncMode, setSyncMode] = useState('local-demo');
  const [celebrationToast, setCelebrationToast] = useState('');
  const [now, setNow] = useState(() => new Date());

  const realtimeRef = useRef(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      birthdayAudio.stop();
    };
  }, []);

  useEffect(() => {
    if (!room?.id) return undefined;
    const conn = connectRoomRealtime(room.id, isGuest ? 'Guest' : room.hostName, {
      onModeChange: (m) => setSyncMode(m),
      onRoomUpdated: (updatedRoom) => {
        if (updatedRoom) onExternalRoomSync?.(updatedRoom);
      },
      onWishAdded: (payload) => {
        if (payload?.room) onExternalRoomSync?.(payload.room);
      },
      onCelebrate: (payload) => {
        setCandlesLit(true);
        setConfettiBurstKey((k) => k + 1);
        setCelebrationToast(
          payload?.actorName
            ? `${payload.actorName} triggered a celebration!`
            : 'Celebration triggered!'
        );
        window.setTimeout(() => setCelebrationToast(''), 3400);
      },
      onPresence: (payload) => {
        if (typeof payload?.onlineCount === 'number') {
          setOnlineCount(payload.onlineCount);
        }
      },
    });
    realtimeRef.current = conn;
    return () => {
      conn.disconnect();
      realtimeRef.current = null;
    };
  }, [room?.id, isGuest, room?.hostName, onExternalRoomSync]);

  const birthDate = useMemo(() => {
    if (!room?.birthDateIso) return new Date(2000, 0, 1);
    const [y, m, d] = room.birthDateIso.split('-').map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  }, [room?.birthDateIso]);

  const exactAge = useMemo(() => calculateExactAge(birthDate, now), [birthDate, now]);
  const countdown = useMemo(() => calculateBirthdayCountdown(birthDate, now), [birthDate, now]);
  const activeTheme = getThemeById(room?.themeId);
  const cakeConfig = room?.cakeConfig || activeTheme.defaultCake;

  const handleCelebrateNow = () => {
    setCandlesLit(true);
    setConfettiBurstKey((k) => k + 1);
    setCelebrationToast(`Happy Birthday, ${room.hostName}!`);
    window.setTimeout(() => setCelebrationToast(''), 3800);
    realtimeRef.current?.triggerCelebrate(isGuest ? 'A guest' : room.hostName);
  };

  const handleToggleMusic = () => {
    if (musicPlaying) {
      birthdayAudio.stop();
      setMusicPlaying(false);
    } else {
      const started = birthdayAudio.playMelody();
      setMusicPlaying(started);
    }
  };

  const updateCakeField = (field, value) => {
    if (isGuest) return;
    onUpdateRoom({
      cakeConfig: {
        ...cakeConfig,
        [field]: value,
      },
    });
  };

  const initials = (room?.hostName || 'B')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="gf-room-page" style={{ background: activeTheme.bgGradient }}>
      <div className="gf-container">
        {isGuestPreview && (
          <div className="gf-guest-preview-banner">
            <span>Previewing Guest Access View (host customization controls are hidden).</span>
            <button type="button" className="gf-secondary-btn" onClick={onExitGuestPreview}>
              <ArrowLeft size={14} />
              Return to Host View
            </button>
          </div>
        )}

        {/* Personalized Welcome Header */}
        <FloatingCard3D className="gf-room-welcome-card" maxTilt={1.6}>
          <div className="gf-room-welcome-row">
            <div className="gf-room-identity">
              {room.avatarDataUrl ? (
                <img src={room.avatarDataUrl} alt={room.hostName} className="gf-room-avatar" />
              ) : (
                <div
                  className="gf-room-avatar gf-room-avatar-initials"
                  style={{
                    background: `linear-gradient(135deg, ${activeTheme.primaryHex}, ${activeTheme.secondaryHex})`,
                  }}
                >
                  {initials}
                </div>
              )}

              <div>
                <div className="gf-room-badges">
                  <span className="gf-holo-chip">{activeTheme.name}</span>
                  <span className="gf-tag">
                    {countdown.isBirthdayToday
                      ? `Turning ${countdown.turningAge} Today!`
                      : `${exactAge.years} yrs · Next birthday in ${countdown.days}d`}
                  </span>
                  <span className="gf-tag gf-tag-violet">
                    <Users size={12} style={{ display: 'inline', marginRight: 4 }} />
                    {syncMode === 'live-backend'
                      ? `${onlineCount} Connected Live`
                      : 'Local Demo Mode'}
                  </span>
                </div>

                <h1 className="gf-room-heading">{room.birthdayMessage}</h1>
              </div>
            </div>

            {!isGuest && (
              <button
                type="button"
                className="gf-secondary-btn"
                onClick={() => setShowCustomizer((p) => !p)}
              >
                <Sliders size={15} />
                {showCustomizer ? 'Hide Customizer' : 'Customize Room & Cake'}
              </button>
            )}
          </div>
        </FloatingCard3D>

        {/* Main 3D Birthday Room Stage */}
        <div className="gf-room-stage-grid">
          <div className="gf-room-3d-main">
            <div className="gf-cake-stage">
              <div className="gf-cake-stage-header">
                <span className="gf-holo-chip">
                  <Cake size={13} />
                  {room.hostName}&apos;s 3D Birthday Room
                </span>
                {celebrationToast ? (
                  <span className="gf-toast">{celebrationToast}</span>
                ) : (
                  <span className="gf-holo-subtle">Drag to rotate 360°</span>
                )}
              </div>

              <Suspense
                fallback={
                  <div className="gf-canvas-box gf-canvas-box-cake">
                    <SceneLoadingFallback label="Entering 3D Birthday Room..." />
                  </div>
                }
              >
                <BirthdayUniverseScene3D
                  themeId={activeTheme.id}
                  showCake
                  cakeConfig={cakeConfig}
                  candlesLit={candlesLit}
                  cutActive={cutActive}
                  confettiBurstKey={confettiBurstKey}
                  autoRotate={autoRotate}
                  height={460}
                />
              </Suspense>

              {/* Interactive Celebration Toolbar */}
              <div className="gf-celebration-controls">
                <button
                  type="button"
                  className="gf-primary-btn gf-celebrate-btn"
                  onClick={handleCelebrateNow}
                >
                  <Sparkles size={17} />
                  Celebrate Now
                </button>

                <button
                  type="button"
                  className="gf-secondary-btn"
                  onClick={() => setCandlesLit((p) => !p)}
                >
                  <Flame size={15} />
                  {candlesLit ? 'Blow Out Candles' : 'Light Candles'}
                </button>

                <button
                  type="button"
                  className="gf-secondary-btn"
                  onClick={() => setCutActive((p) => !p)}
                >
                  <Scissors size={15} />
                  {cutActive ? 'Reset Cake Slice' : 'Cut Cake'}
                </button>

                <button
                  type="button"
                  className="gf-secondary-btn"
                  onClick={handleToggleMusic}
                >
                  {musicPlaying ? <VolumeX size={15} /> : <Music size={15} />}
                  {musicPlaying ? 'Stop Music' : 'Birthday Music'}
                </button>

                <button
                  type="button"
                  className="gf-secondary-btn"
                  onClick={() => setAutoRotate((p) => !p)}
                >
                  <RotateCw size={15} />
                  {autoRotate ? 'Pause Spin' : 'Auto Spin'}
                </button>
              </div>
            </div>
          </div>

          {/* Host-Only Customizer Panel */}
          {!isGuest && showCustomizer && (
            <FloatingCard3D className="gf-customizer-panel" maxTilt={1.8}>
              <div className="gf-form-card-header" style={{ marginBottom: '0.85rem' }}>
                <h2 className="gf-form-card-title">
                  <Palette size={17} style={{ display: 'inline', marginRight: 6 }} />
                  Room &amp; Cake Customizer
                </h2>
              </div>

              <div className="gf-field" style={{ marginBottom: '0.85rem' }}>
                <label htmlFor="custom-message" className="gf-label">
                  Birthday Welcome Message
                </label>
                <input
                  id="custom-message"
                  type="text"
                  className="gf-text-input"
                  maxLength={140}
                  value={room.birthdayMessage}
                  onChange={(e) => onUpdateRoom({ birthdayMessage: e.target.value })}
                />
              </div>

              <div className="gf-field" style={{ marginBottom: '0.85rem' }}>
                <label htmlFor="custom-theme" className="gf-label">
                  Background Universe
                </label>
                <select
                  id="custom-theme"
                  className="gf-select"
                  value={room.themeId}
                  onChange={(e) => onUpdateRoom({ themeId: e.target.value })}
                >
                  {BIRTHDAY_THEMES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="gf-field" style={{ marginBottom: '0.85rem' }}>
                <label htmlFor="custom-design" className="gf-label">
                  Cake Design
                </label>
                <select
                  id="custom-design"
                  className="gf-select"
                  value={cakeConfig.design}
                  onChange={(e) => updateCakeField('design', e.target.value)}
                >
                  {CAKE_DESIGNS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="gf-field" style={{ marginBottom: '0.85rem' }}>
                <label htmlFor="custom-candles" className="gf-label">
                  Number of Candles ({cakeConfig.candleCount})
                </label>
                <input
                  id="custom-candles"
                  type="range"
                  min="1"
                  max="12"
                  value={cakeConfig.candleCount}
                  onChange={(e) => updateCakeField('candleCount', Number(e.target.value))}
                />
              </div>

              <div className="gf-field" style={{ marginBottom: '0.85rem' }}>
                <span className="gf-label">Cake Frosting Color</span>
                <div className="gf-swatch-row">
                  {CAKE_COLOR_PRESETS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      title={c.label}
                      className={`gf-swatch-btn ${cakeConfig.cakeColor === c.value ? 'is-selected' : ''}`}
                      style={{ background: c.value }}
                      onClick={() => updateCakeField('cakeColor', c.value)}
                    />
                  ))}
                </div>
              </div>

              <div className="gf-field" style={{ marginBottom: '0.85rem' }}>
                <span className="gf-label">Ribbon Color</span>
                <div className="gf-swatch-row">
                  {ACCENT_COLOR_PRESETS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      title={c.label}
                      className={`gf-swatch-btn ${cakeConfig.ribbonColor === c.value ? 'is-selected' : ''}`}
                      style={{ background: c.value }}
                      onClick={() => updateCakeField('ribbonColor', c.value)}
                    />
                  ))}
                </div>
              </div>

              <div className="gf-field">
                <span className="gf-label">Decoration Color</span>
                <div className="gf-swatch-row">
                  {ACCENT_COLOR_PRESETS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      title={c.label}
                      className={`gf-swatch-btn ${cakeConfig.decorationColor === c.value ? 'is-selected' : ''}`}
                      style={{ background: c.value }}
                      onClick={() => updateCakeField('decorationColor', c.value)}
                    />
                  ))}
                </div>
              </div>
            </FloatingCard3D>
          )}
        </div>

        {/* Honest sync status callout */}
        <div className="gf-callout" style={{ marginTop: '1.25rem' }}>
          <Info size={16} color="#22d3ee" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            {syncMode === 'live-backend'
              ? 'Real-time Socket.IO celebration sync is active for all guests in this room.'
              : 'Currently running in Local Demo Mode (saved in your browser). Start the included Express + Socket.IO server (`npm run server`) with VITE_API_URL configured for live multi-device synchronization.'}
          </span>
        </div>

        {/* Host Invite Block */}
        {!isGuest && (
          <div style={{ marginTop: '2rem' }}>
            <InviteFriendsPanel
              room={room}
              syncMode={syncMode}
              onPreviewGuestView={() => onUpdateRoom({ __previewGuest: true })}
            />
          </div>
        )}

        {/* Digital Birthday Wish Wall */}
        <BirthdayWishWall
          wishes={room.wishes || []}
          hostName={room.hostName}
          onSubmitWish={onSubmitWish}
        />
      </div>
    </div>
  );
}
