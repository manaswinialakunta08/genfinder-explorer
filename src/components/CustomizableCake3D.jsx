import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

function AnimatedCandle({ position, bodyColor, stripeColor, lit, index, reducedMotion }) {
  const flameRef = useRef();
  const haloRef = useRef();
  const igniteScale = useRef(lit ? 1 : 0);

  useFrame((state, delta) => {
    const target = lit ? 1 : 0;
    igniteScale.current += (target - igniteScale.current) * Math.min(1, delta * 9);

    if (flameRef.current && haloRef.current) {
      if (igniteScale.current < 0.02) {
        flameRef.current.visible = false;
        haloRef.current.visible = false;
        return;
      }
      flameRef.current.visible = true;
      haloRef.current.visible = true;

      const t = state.clock.getElapsedTime();
      const flicker =
        reducedMotion || !lit
          ? 1
          : 1 + Math.sin(t * 10 + index * 1.9) * 0.14 + Math.cos(t * 15 + index) * 0.06;
      flameRef.current.scale.set(
        0.95 * igniteScale.current,
        flicker * igniteScale.current,
        0.95 * igniteScale.current
      );
      flameRef.current.rotation.z = reducedMotion ? 0 : Math.sin(t * 5.2 + index) * 0.08;
      haloRef.current.scale.setScalar(
        igniteScale.current * (reducedMotion ? 1 : 1 + Math.sin(t * 7.5 + index) * 0.16)
      );
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.21, 0]} castShadow>
        <cylinderGeometry args={[0.036, 0.04, 0.42, 14]} />
        <meshStandardMaterial color={bodyColor} roughness={0.3} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.039, 0.039, 0.055, 14]} />
        <meshStandardMaterial color={stripeColor} roughness={0.22} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.05, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <group position={[0, 0.52, 0]}>
        <mesh ref={flameRef}>
          <coneGeometry args={[0.038, 0.135, 12]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f97316"
            emissiveIntensity={2.8}
            roughness={0.18}
          />
        </mesh>
        <mesh ref={haloRef} position={[0, -0.01, 0]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshBasicMaterial color="#fde68a" transparent opacity={0.34} />
        </mesh>
      </group>
    </group>
  );
}

export function ConfettiExplosion({ burstKey, colors }) {
  const groupRef = useRef();
  const velocitiesRef = useRef([]);
  const activeTimeRef = useRef(0);

  const pieces = useMemo(() => {
    const palette = colors?.length
      ? colors
      : ['#22d3ee', '#f472b6', '#fbbf24', '#a855f7', '#38bdf8', '#34d399'];
    const arr = [];
    for (let i = 0; i < 65; i += 1) {
      arr.push({
        color: palette[i % palette.length],
        size: 0.055 + (i % 3) * 0.018,
      });
    }
    return arr;
  }, [colors]);

  useEffect(() => {
    if (!burstKey || !groupRef.current) return;
    activeTimeRef.current = 0;
    velocitiesRef.current = pieces.map((_, idx) => {
      const angle = (idx / pieces.length) * Math.PI * 2 + (idx % 5) * 0.25;
      const speed = 1.6 + (idx % 7) * 0.35;
      return {
        vx: Math.cos(angle) * speed,
        vy: 2.8 + (idx % 6) * 0.48,
        vz: Math.sin(angle) * speed,
        rx: (idx % 3) * 2.1,
        ry: ((idx + 1) % 4) * 1.9,
      };
    });
    groupRef.current.children.forEach((child) => {
      child.position.set(0, 1.15, 0);
      child.visible = true;
    });
  }, [burstKey, pieces]);

  useFrame((_, delta) => {
    if (!burstKey || !groupRef.current || velocitiesRef.current.length === 0) return;
    activeTimeRef.current += delta;
    if (activeTimeRef.current > 4.5) {
      groupRef.current.children.forEach((c) => {
        c.visible = false;
      });
      return;
    }

    const children = groupRef.current.children;
    for (let i = 0; i < children.length; i += 1) {
      const m = children[i];
      const v = velocitiesRef.current[i];
      if (!v) continue;
      v.vy -= 4.2 * delta; // gravity
      m.position.x += v.vx * delta;
      m.position.y += v.vy * delta;
      m.position.z += v.vz * delta;
      m.rotation.x += v.rx * delta;
      m.rotation.y += v.ry * delta;
      if (m.position.y < -1.1) {
        m.visible = false;
      }
    }
  });

  if (!burstKey) return null;

  return (
    <group ref={groupRef}>
      {pieces.map((p, idx) => (
        <mesh key={idx} position={[0, 1.15, 0]}>
          <boxGeometry args={[p.size, p.size * 0.65, 0.012]} />
          <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

export function FloatingBalloons({ colors, reducedMotion }) {
  const balloons = useMemo(() => {
    const palette = colors?.length ? colors : ['#22d3ee', '#a855f7', '#f472b6', '#fbbf24'];
    return [
      { pos: [-2.4, 1.35, -1.2], color: palette[0], scale: 0.34, speed: 1.4 },
      { pos: [-2.05, 1.85, -0.75], color: palette[1 % palette.length], scale: 0.28, speed: 1.7 },
      { pos: [2.45, 1.45, -1.1], color: palette[2 % palette.length], scale: 0.33, speed: 1.5 },
      { pos: [2.05, 1.92, -0.7], color: palette[3 % palette.length], scale: 0.27, speed: 1.8 },
    ];
  }, [colors]);

  return (
    <group>
      {balloons.map((b, idx) => (
        <Float
          key={idx}
          speed={reducedMotion ? 0 : b.speed}
          floatIntensity={reducedMotion ? 0 : 0.42}
          rotationIntensity={reducedMotion ? 0 : 0.12}
          position={b.pos}
        >
          <mesh scale={[b.scale, b.scale * 1.18, b.scale]} castShadow>
            <sphereGeometry args={[1, 20, 20]} />
            <meshStandardMaterial color={b.color} roughness={0.18} metalness={0.15} />
          </mesh>
          <mesh position={[0, -b.scale * 1.9, 0]}>
            <cylinderGeometry args={[0.006, 0.006, b.scale * 1.8, 6]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.5} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function CustomizableCake3D({
  cakeConfig,
  candlesLit = true,
  cutActive = false,
  confettiBurstKey = 0,
  reducedMotion = false,
}) {
  const sliceRef = useRef();
  const orbitRingRef = useRef();
  const flameLightRef = useRef();
  const cutProgress = useRef(0);

  const design = cakeConfig?.design || 'classic-tier';
  const cakeColor = cakeConfig?.cakeColor || '#f8fafc';
  const ribbonColor = cakeConfig?.ribbonColor || '#0284c7';
  const decorationColor = cakeConfig?.decorationColor || '#22d3ee';
  const candleCount = Math.max(1, Math.min(12, Number(cakeConfig?.candleCount) || 6));

  const candlePositions = useMemo(() => {
    const items = [];
    const topY = design === 'modern-minimal' ? 0.88 : 1.15;
    if (candleCount === 1) {
      return [[0, topY, 0]];
    }
    const ringCount = candleCount > 6 ? candleCount - 1 : candleCount;
    if (candleCount > 6) {
      items.push([0, topY, 0]);
    }
    const radius = design === 'modern-minimal' ? 0.46 : 0.38;
    for (let i = 0; i < ringCount; i += 1) {
      const a = (i / ringCount) * Math.PI * 2;
      items.push([Math.cos(a) * radius, topY, Math.sin(a) * radius]);
    }
    return items;
  }, [candleCount, design]);

  const pearls = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 18; i += 1) {
      const a = (i / 18) * Math.PI * 2;
      arr.push([Math.cos(a) * 1.15, -0.25, Math.sin(a) * 1.15]);
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const targetCut = cutActive ? 1 : 0;
    cutProgress.current += (targetCut - cutProgress.current) * Math.min(1, delta * 5);

    if (sliceRef.current) {
      sliceRef.current.position.x = cutProgress.current * 0.85;
      sliceRef.current.position.z = cutProgress.current * 0.65;
      sliceRef.current.position.y = Math.sin(cutProgress.current * Math.PI) * 0.14;
    }
    if (orbitRingRef.current && !reducedMotion) {
      orbitRingRef.current.rotation.z = t * 0.42;
    }
    if (flameLightRef.current) {
      flameLightRef.current.intensity = candlesLit
        ? 2.6 + (reducedMotion ? 0 : Math.sin(t * 10) * 0.35)
        : 0;
    }
  });

  const isModern = design === 'modern-minimal';
  const isRoyal = design === 'royal-crown';
  const isCosmic = design === 'cosmic-orbit';

  return (
    <group position={[0, -0.35, 0]}>
      {/* Pedestal & Platter */}
      <mesh position={[0, -0.52, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.56, 0.24, 32]} />
        <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.7} />
      </mesh>
      <mesh position={[0, -0.37, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.48, 1.4, 0.08, 44]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.2} metalness={0.3} />
      </mesh>

      {/* Bottom Tier */}
      <mesh position={[0, -0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.16, 1.18, 0.58, 44]} />
        <meshStandardMaterial color={cakeColor} roughness={0.42} />
      </mesh>
      <mesh position={[0, -0.24, 0]}>
        <cylinderGeometry args={[1.19, 1.2, 0.12, 44]} />
        <meshStandardMaterial color={ribbonColor} roughness={0.28} metalness={0.25} />
      </mesh>
      {pearls.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.046, 10, 10]} />
          <meshStandardMaterial color={decorationColor} emissive={decorationColor} emissiveIntensity={0.2} />
        </mesh>
      ))}

      {/* Middle Tier */}
      <mesh position={[0, 0.51, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.88, 0.9, 0.48, 44]} />
        <meshStandardMaterial color={cakeColor} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.91, 0.92, 0.1, 44]} />
        <meshStandardMaterial color={ribbonColor} roughness={0.28} metalness={0.25} />
      </mesh>

      {/* Top Tier (omitted for sleek 2-tier modern-minimal) */}
      {!isModern && (
        <>
          <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.62, 0.64, 0.4, 44]} />
            <meshStandardMaterial color={cakeColor} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.82, 0]}>
            <cylinderGeometry args={[0.65, 0.66, 0.085, 44]} />
            <meshStandardMaterial color={decorationColor} roughness={0.25} metalness={0.3} />
          </mesh>
        </>
      )}

      {/* Design-specific 3D embellishments */}
      {isRoyal && (
        <group position={[0, 1.22, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.52, 0.025, 10, 32]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.45} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      )}

      {isCosmic && (
        <mesh ref={orbitRingRef} position={[0, 0.5, 0]} rotation={[Math.PI / 2.6, 0.25, 0]}>
          <torusGeometry args={[1.45, 0.032, 12, 56]} />
          <meshStandardMaterial color={decorationColor} emissive={decorationColor} emissiveIntensity={0.85} />
        </mesh>
      )}

      {/* Animated Cut Cake Slice */}
      <group ref={sliceRef}>
        {cutActive && (
          <group position={[0.45, 0.05, 0.35]} rotation={[0, -0.65, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.45, 0.45, 0.54, 16, 1, false, 0, Math.PI / 4]} />
              <meshStandardMaterial color={cakeColor} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, 0]} rotation={[0, Math.PI / 8, 0]}>
              <boxGeometry args={[0.42, 0.5, 0.06]} />
              <meshStandardMaterial color={ribbonColor} roughness={0.5} />
            </mesh>
          </group>
        )}
      </group>

      {/* Candles */}
      {candlePositions.map((pos, idx) => (
        <Candle
          key={`c-${idx}-${candlePositions.length}`}
          position={pos}
          bodyColor="#ffffff"
          stripeColor={idx % 2 === 0 ? ribbonColor : decorationColor}
          lit={candlesLit}
          index={idx}
          reducedMotion={reducedMotion}
        />
      ))}

      <pointLight
        ref={flameLightRef}
        position={[0, 2.0, 0]}
        color="#fbbf24"
        distance={7}
        decay={2}
      />

      <ConfettiExplosion
        burstKey={confettiBurstKey}
        colors={[ribbonColor, decorationColor, '#fbbf24', '#f472b6', '#ffffff']}
      />
    </group>
  );
}
