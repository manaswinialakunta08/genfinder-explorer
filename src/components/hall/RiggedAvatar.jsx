import React, { Component, useEffect, useMemo, useRef } from 'react';
import { Html, useAnimations, useGLTF } from '@react-three/drei';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { AVATAR_PALETTES } from './hallLayout.js';

const AVATAR_MODEL_URL = '/assets/models/celebration-avatar.glb';

class AvatarLoadErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function ProceduralHumanFallback({ palette, isHost, label }) {
  return (
    <group>
      <mesh position={[0, 1.52, 0]} castShadow>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color={palette.skin} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <capsuleGeometry args={[0.17, 0.36, 6, 12]} />
        <meshStandardMaterial color={palette.top} />
      </mesh>
      <mesh position={[-0.1, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.06, 0.52, 4, 8]} />
        <meshStandardMaterial color={palette.bottom} />
      </mesh>
      <mesh position={[0.1, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.06, 0.52, 4, 8]} />
        <meshStandardMaterial color={palette.bottom} />
      </mesh>
      {isHost && (
        <mesh position={[0, 1.74, 0]}>
          <coneGeometry args={[0.12, 0.16, 6]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.6} metalness={0.8} />
        </mesh>
      )}
      {label && (
        <Html position={[0, 2.08, 0]} center distanceFactor={11} style={{ pointerEvents: 'none' }}>
          <div className={`gf-avatar-nametag ${isHost ? 'is-host' : ''}`}>{label}</div>
        </Html>
      )}
    </group>
  );
}

function RiggedGLBCharacter({
  animation = 'Idle',
  palette = AVATAR_PALETTES[0],
  isHost = false,
  label = '',
  showTag = true,
}) {
  const groupRef = useRef();
  const gltf = useGLTF(AVATAR_MODEL_URL);

  const clonedScene = useMemo(() => {
    const clone = SkeletonUtils.clone(gltf.scene);
    clone.traverse((obj) => {
      if (obj.isSkinnedMesh && obj.material) {
        const mat = obj.material.clone();
        if (mat.name === 'MatSkin') mat.color.set(palette.skin);
        if (mat.name === 'MatHair') mat.color.set(palette.hair);
        if (mat.name === 'MatTop') mat.color.set(isHost ? '#7c3aed' : palette.top);
        if (mat.name === 'MatBottom') mat.color.set(palette.bottom);
        if (mat.name === 'MatShoes') mat.color.set(palette.shoes);
        obj.material = mat;
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return clone;
  }, [gltf.scene, palette.skin, palette.hair, palette.top, palette.bottom, palette.shoes, isHost]);

  const { actions } = useAnimations(gltf.animations, groupRef);
  const activeActionRef = useRef(null);

  useEffect(() => {
    if (!actions) return undefined;
    const clipName = actions[animation] ? animation : 'Idle';
    const nextAction = actions[clipName];
    if (!nextAction) return undefined;

    if (activeActionRef.current && activeActionRef.current !== nextAction) {
      activeActionRef.current.fadeOut(0.22);
    }

    nextAction.reset().fadeIn(0.22).play();
    activeActionRef.current = nextAction;

    return undefined;
  }, [actions, animation]);

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />

      {/* Special Host Crown & Celebratory Halo */}
      {isHost && (
        <group position={[0, 1.82, 0]}>
          <mesh rotation={[0, 0, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.11, 0.11, 6]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#f59e0b"
              emissiveIntensity={0.6}
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.78, 0]}>
            <ringGeometry args={[0.52, 0.64, 32]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.55} />
          </mesh>
        </group>
      )}

      {showTag && label && (
        <Html position={[0, isHost ? 2.15 : 1.98, 0]} center distanceFactor={12} style={{ pointerEvents: 'none' }}>
          <div className={`gf-avatar-nametag ${isHost ? 'is-host' : ''}`}>
            {isHost ? `👑 ${label}` : label}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function RiggedAvatar({
  position = [0, 0, 0],
  rotationY = 0,
  animation = 'Idle',
  palette = AVATAR_PALETTES[0],
  isHost = false,
  label = '',
  showTag = true,
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <AvatarLoadErrorBoundary
        fallback={<ProceduralHumanFallback palette={palette} isHost={isHost} label={label} />}
      >
        <RiggedGLBCharacter
          animation={animation}
          palette={palette}
          isHost={isHost}
          label={label}
          showTag={showTag}
        />
      </AvatarLoadErrorBoundary>
    </group>
  );
}

useGLTF.preload(AVATAR_MODEL_URL);
