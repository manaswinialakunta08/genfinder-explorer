import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { useViewportProfile } from '../../hooks/useSpatialMotion.js';
import CanvasFallbackBoundary from '../CanvasFallbackBoundary.jsx';
import CustomizableCake3D from '../CustomizableCake3D.jsx';
import HallArchitecture from './HallArchitecture.jsx';
import RiggedAvatar from './RiggedAvatar.jsx';
import ThirdPersonController from './ThirdPersonController.jsx';
import { AVATAR_PALETTES, DEMO_COMPANIONS } from './hallLayout.js';

export default function BirthdayHallScene3D({
  room,
  isGuest = false,
  playerName = 'You',
  candlesLit = true,
  cutActive = false,
  confettiBurstKey = 0,
  balloonBounceKey = 0,
  celebrating = false,
  playerEmote = null,
  syncMode = 'local-demo',
  remotePlayers = [],
  joystickRef,
  jumpSignal = 0,
  interactSignal = 0,
  onInteract,
  onNearbyChange,
  onPlayerMove,
}) {
  const { device, reducedMotion } = useViewportProfile();

  const playerPalette = useMemo(
    () => (isGuest ? AVATAR_PALETTES[3] : AVATAR_PALETTES[0]),
    [isGuest]
  );

  // Show clearly labeled Demo Companion avatars only when offline/solo with no real remote players
  const showDemoCompanions = syncMode !== 'live-backend' && remotePlayers.length === 0;

  return (
    <div className="gf-hall-canvas-wrap">
      <CanvasFallbackBoundary
        loadingLabel="Entering 3D Virtual Birthday Celebration Hall..."
        fallback={
          <div className="gf-canvas-fallback">
            <div style={{ fontWeight: 800, fontSize: '1.2rem', color: '#f8fafc' }}>
              3D Birthday Hall Unavailable
            </div>
            <p style={{ color: '#94a3b8', maxWidth: 360 }}>
              WebGL failed to initialize on this device. You can still browse birthday wishes and invite details using the controls above.
            </p>
          </div>
        }
      >
        <Canvas
          shadows={device !== 'mobile'}
          dpr={device === 'mobile' ? [1, 1.3] : [1, 1.75]}
          camera={{ position: [0, 3.2, 10.5], fov: 50 }}
          gl={{ antialias: device !== 'mobile', powerPreference: 'high-performance' }}
        >
          <HallArchitecture
            themeId={room?.themeId}
            hostName={room?.hostName}
            celebrating={celebrating}
            balloonBounceKey={balloonBounceKey}
            reducedMotion={reducedMotion}
          >
            <CustomizableCake3D
              cakeConfig={room?.cakeConfig}
              candlesLit={candlesLit}
              cutActive={cutActive}
              confettiBurstKey={confettiBurstKey}
              reducedMotion={reducedMotion}
            />
          </HallArchitecture>

          {/* Controlled User Avatar (Host controls Crowned Host Avatar; Guest controls Guest Avatar) */}
          <ThirdPersonController
            playerName={isGuest ? playerName : room?.hostName || 'Host'}
            isHost={!isGuest}
            initialPosition={isGuest ? [0, 0, 6.2] : [1.8, 0, 0.9]}
            palette={playerPalette}
            forcedEmote={celebrating ? 'Celebrating' : playerEmote}
            joystickRef={joystickRef}
            jumpSignal={jumpSignal}
            interactSignal={interactSignal}
            onInteract={onInteract}
            onNearbyChange={onNearbyChange}
            onPlayerMove={syncMode === 'live-backend' ? onPlayerMove : undefined}
            reducedMotion={reducedMotion}
          />

          {/* When a Guest visits, render the Host Avatar welcoming guests near the central cake */}
          {isGuest && (
            <RiggedAvatar
              position={[2.0, 0, -1.6]}
              rotationY={0.45}
              animation={celebrating ? 'Celebrating' : 'Waving'}
              palette={AVATAR_PALETTES[0]}
              isHost
              label={`${room?.hostName || 'Host'} (Birthday Host)`}
            />
          )}

          {/* Real Remote Multiplayer Players synced via Socket.IO */}
          {remotePlayers.map((rp, idx) => (
            <RiggedAvatar
              key={rp.socketId}
              position={[rp.x || 0, rp.y || 0, rp.z || 4]}
              rotationY={rp.rotY || 0}
              animation={celebrating ? 'Celebrating' : rp.animation || 'Idle'}
              palette={AVATAR_PALETTES[(idx + 1) % AVATAR_PALETTES.length]}
              isHost={false}
              label={rp.name || 'Guest'}
            />
          ))}

          {/* Clearly labeled Demo Mode companion characters when no live multiplayer backend is active */}
          {showDemoCompanions &&
            DEMO_COMPANIONS.map((npc) => (
              <RiggedAvatar
                key={npc.id}
                position={npc.position}
                rotationY={npc.rotationY}
                animation={celebrating ? 'Celebrating' : npc.defaultAnim}
                palette={npc.palette}
                isHost={false}
                label={npc.name}
              />
            ))}
        </Canvas>
      </CanvasFallbackBoundary>
    </div>
  );
}
