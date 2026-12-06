import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import RiggedAvatar from './RiggedAvatar.jsx';
import {
  AVATAR_PALETTES,
  HALL_BOUNDS,
  findNearestInteractable,
  resolvePlayerCollision,
} from './hallLayout.js';

export default function ThirdPersonController({
  playerName = 'You',
  isHost = false,
  initialPosition = [0, 0, 5.8],
  palette = AVATAR_PALETTES[0],
  forcedEmote = null,
  joystickRef,
  jumpSignal = 0,
  interactSignal = 0,
  onInteract,
  onNearbyChange,
  onPlayerMove,
  reducedMotion = false,
}) {
  const { camera, gl } = useThree();

  const posRef = useRef(new THREE.Vector3(initialPosition[0], 0, initialPosition[2]));
  const velYRef = useRef(0);
  const rotYRef = useRef(Math.PI); // Face toward cake & banner (-Z)
  const keysRef = useRef({});

  const camYawRef = useRef(0);
  const camPitchRef = useRef(0.32);
  const camDistRef = useRef(6.2);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const [avatarTransform, setAvatarTransform] = useState({
    position: [initialPosition[0], 0, initialPosition[2]],
    rotationY: Math.PI,
  });
  const [animState, setAnimState] = useState('Idle');
  const animStateRef = useRef('Idle');
  const nearbyIdRef = useRef(null);
  const lastSyncTimeRef = useRef(0);

  const triggerJump = () => {
    if (posRef.current.y <= 0.02) {
      velYRef.current = 5.2;
    }
  };

  useEffect(() => {
    if (jumpSignal > 0) triggerJump();
  }, [jumpSignal]);

  useEffect(() => {
    if (interactSignal > 0) {
      const nearest = findNearestInteractable(posRef.current.x, posRef.current.z);
      if (nearest) onInteract?.(nearest);
    }
  }, [interactSignal, onInteract]);

  // Keyboard & mouse camera listeners scoped cleanly
  useEffect(() => {
    const isTypingInInput = (target) => {
      const tag = target?.tagName?.toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select';
    };

    const onKeyDown = (e) => {
      if (isTypingInInput(e.target)) return;
      const code = e.code;
      keysRef.current[code] = true;

      if (code === 'Space') {
        e.preventDefault();
        triggerJump();
      }
      if (code === 'KeyE') {
        const nearest = findNearestInteractable(posRef.current.x, posRef.current.z);
        if (nearest) onInteract?.(nearest);
      }
    };

    const onKeyUp = (e) => {
      keysRef.current[e.code] = false;
    };

    const dom = gl.domElement;
    const onPointerDown = (e) => {
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      camYawRef.current -= dx * 0.0065;
      camPitchRef.current = Math.max(0.12, Math.min(0.95, camPitchRef.current + dy * 0.0045));
    };
    const onPointerUp = () => {
      draggingRef.current = false;
    };
    const onWheel = (e) => {
      e.preventDefault();
      camDistRef.current = Math.max(3.6, Math.min(11.5, camDistRef.current + e.deltaY * 0.0045));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl.domElement, onInteract]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const keys = keysRef.current;

    let moveX = 0;
    let moveZ = 0;

    if (keys.KeyW || keys.ArrowUp) moveZ -= 1;
    if (keys.KeyS || keys.ArrowDown) moveZ += 1;
    if (keys.KeyA || keys.ArrowLeft) moveX -= 1;
    if (keys.KeyD || keys.ArrowRight) moveX += 1;

    if (joystickRef?.current) {
      moveX += joystickRef.current.x;
      moveZ += joystickRef.current.y;
    }

    const inputLen = Math.hypot(moveX, moveZ);
    const isMoving = inputLen > 0.08;

    if (isMoving) {
      const nx = moveX / Math.max(1, inputLen);
      const nz = moveZ / Math.max(1, inputLen);

      // Move relative to camera horizontal yaw
      const sinY = Math.sin(camYawRef.current);
      const cosY = Math.cos(camYawRef.current);
      const worldDx = nx * cosY + nz * sinY;
      const worldDz = -nx * sinY + nz * cosY;

      const speed = 4.6;
      const nextX = posRef.current.x + worldDx * speed * dt;
      const nextZ = posRef.current.z + worldDz * speed * dt;
      const [resolvedX, resolvedZ] = resolvePlayerCollision(nextX, nextZ, 0.45);

      posRef.current.x = resolvedX;
      posRef.current.z = resolvedZ;

      const targetYaw = Math.atan2(worldDx, worldDz);
      let diff = targetYaw - rotYRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rotYRef.current += diff * Math.min(1, dt * 12);
    }

    // Jump physics
    if (posRef.current.y > 0 || velYRef.current > 0) {
      posRef.current.y += velYRef.current * dt;
      velYRef.current -= 14.5 * dt;
      if (posRef.current.y <= 0) {
        posRef.current.y = 0;
        velYRef.current = 0;
      }
    }

    // Determine skeletal animation
    const nextAnim = isMoving ? 'Walking' : forcedEmote || 'Idle';
    if (nextAnim !== animStateRef.current) {
      animStateRef.current = nextAnim;
      setAnimState(nextAnim);
    }

    // Check nearby interactable prop
    const nearest = findNearestInteractable(posRef.current.x, posRef.current.z);
    const nextNearbyId = nearest?.id || null;
    if (nextNearbyId !== nearbyIdRef.current) {
      nearbyIdRef.current = nextNearbyId;
      onNearbyChange?.(nearest);
    }

    // Update avatar group transform directly via state only when moved/rotated or jumping
    setAvatarTransform({
      position: [posRef.current.x, posRef.current.y, posRef.current.z],
      rotationY: rotYRef.current,
    });

    // Third-person smooth camera orbit clamped inside hall walls
    const dist = camDistRef.current;
    const pitch = camPitchRef.current;
    const yaw = camYawRef.current;
    const desiredCamX = Math.max(
      HALL_BOUNDS.minX - 0.5,
      Math.min(HALL_BOUNDS.maxX + 0.5, posRef.current.x + Math.sin(yaw) * Math.cos(pitch) * dist)
    );
    const desiredCamY = Math.max(
      1.1,
      Math.min(7.8, posRef.current.y + 1.45 + Math.sin(pitch) * dist)
    );
    const desiredCamZ = Math.max(
      HALL_BOUNDS.minZ - 0.5,
      Math.min(HALL_BOUNDS.maxZ + 0.8, posRef.current.z + Math.cos(yaw) * Math.cos(pitch) * dist)
    );

    const camLerp = reducedMotion ? 1 : Math.min(1, dt * 9);
    camera.position.lerp(new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ), camLerp);
    camera.lookAt(posRef.current.x, posRef.current.y + 1.35, posRef.current.z);

    // Throttled multiplayer position sync (~10 Hz)
    const elapsed = state.clock.getElapsedTime();
    if (onPlayerMove && elapsed - lastSyncTimeRef.current > 0.1) {
      lastSyncTimeRef.current = elapsed;
      onPlayerMove({
        x: Number(posRef.current.x.toFixed(2)),
        y: Number(posRef.current.y.toFixed(2)),
        z: Number(posRef.current.z.toFixed(2)),
        rotY: Number(rotYRef.current.toFixed(2)),
        animation: nextAnim,
      });
    }
  });

  return (
    <RiggedAvatar
      position={avatarTransform.position}
      rotationY={avatarTransform.rotationY}
      animation={animState}
      palette={palette}
      isHost={isHost}
      label={isHost ? `${playerName} (Host)` : playerName}
      showTag
    />
  );
}
