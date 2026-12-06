import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Hand,
  Link2,
  MessageSquareHeart,
  Music,
  Palette,
  Scissors,
  Sliders,
  Sparkles,
  Users,
  VolumeX,
  X,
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
import { useViewportProfile } from '../hooks/useSpatialMotion.js';
import InviteFriendsPanel from './InviteFriendsPanel.jsx';
import BirthdayWishWall from './BirthdayWishWall.jsx';
import TouchControlsHUD from './hall/TouchControlsHUD.jsx';
import { SceneLoadingFallback } from './CanvasFallbackBoundary.jsx';

const BirthdayHallScene3D = lazy(() => import('./hall/BirthdayHallScene3D.jsx'));

const EMOTE_ACTIONS = [
  { id: null, label: 'Stand' },
  { id: 'Dancing', label: 'Dance' },
  { id: 'Clapping', label: 'Clap' },
  { id: 'Cheering', label: 'Cheer' },
  { id: 'Waving', label: 'Wave' },
];

export default function BirthdayRoomPage({
  room,
  isGuest = false,
  isGuestPreview = false,
  onExitGuestPreview,
  onUpdateRoom,
  onSubmitWish,
  onExternalRoomSync,
}) {
  const { device } = useViewportProfile();

  const [candlesLit, setCandlesLit] = useState(true);
  const [cutActive, setCutActive] = useState(false);
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);
  const [balloonBounceKey, setBalloonBounceKey] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const [playerEmote, setPlayerEmote] = useState('Dancing');
  const [musicPlaying, setMusicPlaying] = useState(false);

  const [activeDrawer, setActiveDrawer] = useState(null); // 'customizer' | 'wishes' | 'invite' | null
  const [guestDisplayName, setGuestDisplayName] = useState(() => (isGuest ? 'Guest' : room?.hostName || 'Host'));
  const [guestNameModalOpen, setGuestNameModalOpen] = useState(isGuest && !isGuestPreview);
  const [tempGuestInput, setTempGuestInput] = useState('');

  const [nearbyInteractable, setNearbyInteractable] = useState(null);
  const [onlineCount, setOnlineCount] = useState(1);
  const [syncMode, setSyncMode] = useState('local-demo');
  const [remotePlayers, setRemotePlayers] = useState([]);
  const [celebrationToast, setCelebrationToast] = useState('');
  const [now, setNow] = useState(() => new Date());

  const [jumpSignal, setJumpSignal] = useState(0);
  const [interactSignal, setInteractSignal] = useState(0);
  const joystickRef = useRef({ x: 0, y: 0 });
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
    const actor = isGuest ? guestDisplayName : room.hostName;
    const conn = connectRoomRealtime(room.id, actor, {
      onModeChange: (m) => setSyncMode(m),
      onRoomUpdated: (updatedRoom) => {
        if (updatedRoom) onExternalRoomSync?.(updatedRoom);
      },
      onWishAdded: (payload) => {
        if (payload?.room) onExternalRoomSync?.(payload.room);
      },
      onCelebrate: (payload) => {
        setCandlesLit(true);
        setCelebrating(true);
        setConfettiBurstKey((k) => k + 1);
        setCelebrationToast(
          payload?.actorName
            ? `${payload.actorName} started a hall celebration!`
            : 'Hall celebration started!'
        );
        window.setTimeout(() => setCelebrating(false), 5000);
        window.setTimeout(() => setCelebrationToast(''), 3800);
      },
      onPresence: (payload) => {
        if (typeof payload?.onlineCount === 'number') {
          setOnlineCount(payload.onlineCount);
        }
      },
      onPlayersSnapshot: (list) => {
        if (Array.isArray(list)) setRemotePlayers(list);
      },
      onPlayerMoved: (player) => {
        if (!player?.socketId) return;
        setRemotePlayers((prev) => {
          const exists = prev.some((p) => p.socketId === player.socketId);
          if (exists) {
            return prev.map((p) => (p.socketId === player.socketId ? player : p));
          }
          return [...prev, player];
        });
      },
      onPlayerLeft: ({ socketId }) => {
        setRemotePlayers((prev) => prev.filter((p) => p.socketId !== socketId));
      },
      onCakeSynced: (state) => {
        setCandlesLit(Boolean(state.candlesLit));
        setCutActive(Boolean(state.cutActive));
      },
    });
    realtimeRef.current = conn;
    return () => {
      conn.disconnect();
      realtimeRef.current = null;
    };
  }, [room?.id, isGuest, room?.hostName, guestDisplayName, onExternalRoomSync]);

  const birthDate = useMemo(() => {
    if (!room?.birthDateIso) return new Date(2000, 0, 1);
    const [y, m, d] = room.birthDateIso.split('-').map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  }, [room?.birthDateIso]);

  const exactAge = useMemo(() => calculateExactAge(birthDate, now), [birthDate, now]);
  const countdown = useMemo(() => calculateBirthdayCountdown(birthDate, now), [birthDate, now]);
  const activeTheme = getThemeById(room?.themeId);
  const cakeConfig = room?.cakeConfig || activeTheme.defaultCake;

  const handleCelebrateNow = useCallback(() => {
    setCandlesLit(true);
    setCelebrating(true);
    setConfettiBurstKey((k) => k + 1);
    setCelebrationToast(`Happy Birthday, ${room.hostName}! Let's Celebrate!`);
    window.setTimeout(() => setCelebrating(false), 5000);
    window.setTimeout(() => setCelebrationToast(''), 3800);
    realtimeRef.current?.triggerCelebrate(isGuest ? guestDisplayName : room.hostName);
  }, [room.hostName, isGuest, guestDisplayName]);

  const handleToggleCandles = () => {
    const nextLit = !candlesLit;
    setCandlesLit(nextLit);
    realtimeRef.current?.sendCakeAction({ candlesLit: nextLit, cutActive });
  };

  const handleToggleCut = () => {
    const nextCut = !cutActive;
    setCutActive(nextCut);
    realtimeRef.current?.sendCakeAction({ candlesLit, cutActive: nextCut });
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

  const handleHallInteract = useCallback(
    (interactable) => {
      if (!interactable) return;
      if (interactable.id === 'cake') {
        handleCelebrateNow();
      } else if (interactable.id === 'dance-floor') {
        setPlayerEmote('Dancing');
        setCelebrationToast('Dancing on the glowing floor!');
        window.setTimeout(() => setCelebrationToast(''), 2500);
      } else if (interactable.id === 'wish-board') {
        setActiveDrawer('wishes');
      } else if (interactable.id.startsWith('balloons')) {
        setBalloonBounceKey((k) => k + 1);
        setCelebrationToast('Balloons bounced!');
        window.setTimeout(() => setCelebrationToast(''), 2200);
      }
    },
    [handleCelebrateNow]
  );

  const updateCakeField = (field, value) => {
    if (isGuest) return;
    onUpdateRoom({
      cakeConfig: {
        ...cakeConfig,
        [field]: value,
      },
    });
  };

  return (
    <div className="gf-hall-viewport">
      {/* Full-Screen Interactive 3D Birthday Hall */}
      <Suspense
        fallback={
          <div className="gf-hall-loading">
            <SceneLoadingFallback label="Building 3D Virtual Birthday Celebration Hall..." />
          </div>
        }
      >
        <BirthdayHallScene3D
          room={room}
          isGuest={isGuest}
          playerName={isGuest ? guestDisplayName : room.hostName}
          candlesLit={candlesLit}
          cutActive={cutActive}
          confettiBurstKey={confettiBurstKey}
          balloonBounceKey={balloonBounceKey}
          celebrating={celebrating}
          playerEmote={playerEmote}
          syncMode={syncMode}
          remotePlayers={remotePlayers}
          joystickRef={joystickRef}
          jumpSignal={jumpSignal}
          interactSignal={interactSignal}
          onInteract={handleHallInteract}
          onNearbyChange={setNearbyInteractable}
          onPlayerMove={(move) => realtimeRef.current?.sendMove(move)}
        />
      </Suspense>

      {/* Top-Left HUD Overlay */}
      <div className="gf-hud-top-left">
        {isGuestPreview && (
          <div className="gf-guest-preview-banner" style={{ marginBottom: '0.5rem' }}>
            <span>Guest View</span>
            <button type="button" className="gf-secondary-btn" onClick={onExitGuestPreview}>
              <ArrowLeft size={13} />
              Host View
            </button>
          </div>
        )}

        <div className="gf-hud-glass">
          <div className="gf-room-badges" style={{ marginBottom: '0.25rem' }}>
            <span className="gf-holo-chip">{activeTheme.name}</span>
            <span className="gf-tag">
              {countdown.isBirthdayToday
                ? `Turning ${countdown.turningAge} Today!`
                : `${exactAge.years} yrs · ${countdown.days}d to bday`}
            </span>
            <span className="gf-tag gf-tag-violet">
              <Users size={11} style={{ display: 'inline', marginRight: 4 }} />
              {syncMode === 'live-backend'
                ? `${onlineCount} Live in Hall`
                : 'Demo Mode (AI Companions)'}
            </span>
          </div>
          <div className="gf-hud-title">{room.birthdayMessage}</div>
        </div>

        {nearbyInteractable && (
          <button
            type="button"
            className="gf-interact-prompt"
            onClick={() => handleHallInteract(nearbyInteractable)}
          >
            <Hand size={15} />
            <span>
              <strong>Press E / Tap:</strong> {nearbyInteractable.prompt}
            </span>
          </button>
        )}

        {celebrationToast && <div className="gf-toast">{celebrationToast}</div>}
      </div>

      {/* Top-Right HUD Action Buttons */}
      <div className="gf-hud-top-right">
        <button
          type="button"
          className="gf-primary-btn gf-hud-celebrate-btn"
          onClick={handleCelebrateNow}
        >
          <Sparkles size={16} />
          Celebrate Now
        </button>

        <button
          type="button"
          className={`gf-hud-btn ${activeDrawer === 'wishes' ? 'is-active' : ''}`}
          onClick={() => setActiveDrawer(activeDrawer === 'wishes' ? null : 'wishes')}
        >
          <MessageSquareHeart size={15} />
          <span>Wishes ({(room.wishes || []).length})</span>
        </button>

        {!isGuest && (
          <>
            <button
              type="button"
              className={`gf-hud-btn ${activeDrawer === 'invite' ? 'is-active' : ''}`}
              onClick={() => setActiveDrawer(activeDrawer === 'invite' ? null : 'invite')}
            >
              <Link2 size={15} />
              <span>Invite</span>
            </button>

            <button
              type="button"
              className={`gf-hud-btn ${activeDrawer === 'customizer' ? 'is-active' : ''}`}
              onClick={() => setActiveDrawer(activeDrawer === 'customizer' ? null : 'customizer')}
            >
              <Sliders size={15} />
              <span>Customize Hall</span>
            </button>
          </>
        )}

        <button type="button" className="gf-hud-btn" onClick={handleToggleMusic}>
          {musicPlaying ? <VolumeX size={15} /> : <Music size={15} />}
          <span>{musicPlaying ? 'Mute' : 'Music'}</span>
        </button>
      </div>

      {/* Bottom Emote & Cake Interaction Bar */}
      <div className="gf-hud-bottom-bar">
        <div className="gf-hud-controls-hint">
          WASD Move &middot; Drag Rotate &middot; Scroll Zoom &middot; Space Jump &middot; E Interact
        </div>
        <div className="gf-hud-action-dock">
          {EMOTE_ACTIONS.map((em) => (
            <button
              key={em.label}
              type="button"
              className={`gf-dock-btn ${playerEmote === em.id ? 'is-active' : ''}`}
              onClick={() => setPlayerEmote(em.id)}
            >
              {em.label}
            </button>
          ))}
          <span className="gf-dock-divider" />
          <button type="button" className="gf-dock-btn" onClick={handleToggleCandles}>
            <Flame size={13} />
            {candlesLit ? 'Blow Candles' : 'Light Candles'}
          </button>
          <button type="button" className="gf-dock-btn" onClick={handleToggleCut}>
            <Scissors size={13} />
            {cutActive ? 'Reset Slice' : 'Cut Cake'}
          </button>
        </div>
      </div>

      {/* Mobile Touch Controls */}
      {device !== 'desktop' && (
        <TouchControlsHUD
          joystickRef={joystickRef}
          onJump={() => setJumpSignal((s) => s + 1)}
          onInteract={() => setInteractSignal((s) => s + 1)}
          interactLabel={nearbyInteractable?.label}
        />
      )}

      {/* Guest Name Entry Modal */}
      {guestNameModalOpen && (
        <div className="gf-modal-backdrop">
          <div className="gf-drawer-card" style={{ maxWidth: 420 }}>
            <h2 className="gf-form-card-title" style={{ marginBottom: '0.4rem' }}>
              Enter {room.hostName}&apos;s Birthday Hall
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: '0 0 1rem' }}>
              Choose a display name for your 3D avatar inside the celebration hall (no registration required).
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (tempGuestInput.trim().length >= 2) {
                  setGuestDisplayName(tempGuestInput.trim().slice(0, 32));
                }
                setGuestNameModalOpen(false);
              }}
            >
              <input
                type="text"
                className="gf-text-input"
                style={{ paddingLeft: '0.9rem', marginBottom: '0.9rem' }}
                placeholder="Your name (e.g., Jordan)"
                maxLength={32}
                value={tempGuestInput}
                onChange={(e) => setTempGuestInput(e.target.value)}
              />
              <button type="submit" className="gf-primary-btn">
                Join Celebration Hall
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Slide-over Drawers for Wishes, Invite, and Host Customizer */}
      {activeDrawer && (
        <div className="gf-drawer-overlay">
          <div className="gf-drawer-panel">
            <div className="gf-drawer-head">
              <span className="gf-holo-chip">
                {activeDrawer === 'wishes'
                  ? 'Digital Wish Wall'
                  : activeDrawer === 'invite'
                    ? 'Invite Friends'
                    : 'Customize 3D Hall & Cake'}
              </span>
              <button
                type="button"
                className="gf-hud-btn"
                onClick={() => setActiveDrawer(null)}
                aria-label="Close panel"
              >
                <X size={16} />
              </button>
            </div>

            <div className="gf-drawer-body">
              {activeDrawer === 'wishes' && (
                <BirthdayWishWall
                  wishes={room.wishes || []}
                  hostName={room.hostName}
                  onSubmitWish={onSubmitWish}
                  defaultGuestName={isGuest ? guestDisplayName : ''}
                />
              )}

              {activeDrawer === 'invite' && !isGuest && (
                <InviteFriendsPanel
                  room={room}
                  syncMode={syncMode}
                  onPreviewGuestView={() => {
                    setActiveDrawer(null);
                    onUpdateRoom({ __previewGuest: true });
                  }}
                />
              )}

              {activeDrawer === 'customizer' && !isGuest && (
                <div className="gf-customizer-form">
                  <div className="gf-field" style={{ marginBottom: '0.9rem' }}>
                    <label htmlFor="hall-msg" className="gf-label">
                      Birthday Welcome Message
                    </label>
                    <input
                      id="hall-msg"
                      type="text"
                      className="gf-text-input"
                      style={{ paddingLeft: '0.9rem' }}
                      maxLength={140}
                      value={room.birthdayMessage}
                      onChange={(e) => onUpdateRoom({ birthdayMessage: e.target.value })}
                    />
                  </div>

                  <div className="gf-field" style={{ marginBottom: '0.9rem' }}>
                    <label htmlFor="hall-theme" className="gf-label">
                      3D Hall Theme Environment
                    </label>
                    <select
                      id="hall-theme"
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

                  <div className="gf-field" style={{ marginBottom: '0.9rem' }}>
                    <label htmlFor="hall-cake-design" className="gf-label">
                      Cake Design
                    </label>
                    <select
                      id="hall-cake-design"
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

                  <div className="gf-field" style={{ marginBottom: '0.9rem' }}>
                    <label htmlFor="hall-candles" className="gf-label">
                      Number of Candles ({cakeConfig.candleCount})
                    </label>
                    <input
                      id="hall-candles"
                      type="range"
                      min="1"
                      max="12"
                      value={cakeConfig.candleCount}
                      onChange={(e) => updateCakeField('candleCount', Number(e.target.value))}
                    />
                  </div>

                  <div className="gf-field" style={{ marginBottom: '0.9rem' }}>
                    <span className="gf-label">
                      <Palette size={12} style={{ display: 'inline', marginRight: 4 }} />
                      Cake Frosting Color
                    </span>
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

                  <div className="gf-field" style={{ marginBottom: '0.9rem' }}>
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
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
