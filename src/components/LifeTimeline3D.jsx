import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useViewportProfile } from '../hooks/useSpatialMotion.js';

function TimelineCurve3D({ milestones, selectedIndex, onSelect, reducedMotion }) {
  const groupRef = useRef();
  const pulseRef = useRef();
  const revealProgress = useRef(0);

  useEffect(() => {
    revealProgress.current = 0;
  }, [milestones]);

  const { curve, nodePositions } = useMemo(() => {
    const count = Math.max(2, milestones.length);
    const points = milestones.map((_, idx) => {
      const t = milestones.length === 1 ? 0.5 : idx / (count - 1);
      const x = -3.7 + t * 7.4;
      const y = Math.sin(t * Math.PI * 1.45) * 0.88;
      const z = Math.cos(t * Math.PI * 1.1) * 0.72;
      return new THREE.Vector3(x, y, z);
    });

    if (points.length === 1) {
      points.push(new THREE.Vector3(2.4, 0.2, 0));
    }

    const spline = new THREE.CatmullRomCurve3(points);
    return { curve: spline, nodePositions: points.slice(0, milestones.length) };
  }, [milestones]);

  useFrame((state, delta) => {
    const elapsed = state.clock.getElapsedTime();
    revealProgress.current = Math.min(1, revealProgress.current + delta * 1.5);

    if (groupRef.current) {
      groupRef.current.scale.x = reducedMotion ? 1 : 0.25 + revealProgress.current * 0.75;
      groupRef.current.position.y = reducedMotion ? 0 : Math.sin(elapsed * 0.8) * 0.05;
    }
    if (pulseRef.current && !reducedMotion) {
      const s = 1 + Math.sin(elapsed * 3.4) * 0.18;
      pulseRef.current.scale.setScalar(s);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Glowing Curved 3D Journey Path */}
      <mesh>
        <tubeGeometry args={[curve, 72, 0.048, 14, false]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#3b82f6"
          emissiveIntensity={0.6}
          roughness={0.25}
          metalness={0.55}
        />
      </mesh>

      {milestones.map((m, idx) => {
        const pos = nodePositions[idx];
        const isSelected = idx === selectedIndex;
        const isCurrent = m.isCurrent;
        const isFuture = m.isFuture;

        const baseColor = isCurrent
          ? '#22d3ee'
          : isFuture
            ? '#a78bfa'
            : isSelected
              ? '#f8fafc'
              : '#60a5fa';

        return (
          <group key={m.id || `${m.year}-${m.label}`} position={[pos.x, pos.y, pos.z]}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelect(idx);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'default';
              }}
            >
              <sphereGeometry args={[isCurrent ? 0.2 : isSelected ? 0.165 : 0.125, 22, 22]} />
              <meshStandardMaterial
                color={baseColor}
                emissive={isCurrent ? '#22d3ee' : isFuture ? '#8b5cf6' : '#3b82f6'}
                emissiveIntensity={isCurrent ? 1.25 : isSelected ? 0.85 : 0.45}
                roughness={0.2}
                metalness={0.4}
                transparent={isFuture}
                opacity={isFuture ? 0.82 : 1}
              />
            </mesh>

            {isCurrent && (
              <mesh ref={pulseRef}>
                <sphereGeometry args={[0.29, 20, 20]} />
                <meshBasicMaterial color="#22d3ee" transparent opacity={0.24} />
              </mesh>
            )}

            {(idx === 0 || isCurrent || isSelected || isFuture) && (
              <Html position={[0, 0.35, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
                <div
                  style={{
                    background: isCurrent
                      ? 'linear-gradient(135deg, #06b6d4, #3b82f6)'
                      : isFuture
                        ? 'rgba(76, 29, 149, 0.88)'
                        : 'rgba(15, 23, 42, 0.9)',
                    color: '#f8fafc',
                    border: isFuture ? '1px solid rgba(196, 181, 253, 0.6)' : '1px solid rgba(103, 232, 249, 0.55)',
                    borderRadius: 999,
                    padding: '2px 9px',
                    fontSize: 11,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    boxShadow: '0 4px 14px rgba(2, 6, 23, 0.5)',
                  }}
                >
                  {m.year} &middot; {m.label}
                  {m.isFuture ? ' (Illustrative)' : ''}
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}

export default function LifeTimeline3D({ milestones, selectedIndex, onSelect }) {
  const { device, reducedMotion } = useViewportProfile();

  return (
    <Canvas
      dpr={device === 'mobile' ? [1, 1.35] : [1, 1.85]}
      camera={{ position: [0, 1.4, 6.6], fov: 44 }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.75} color="#dbeafe" />
      <directionalLight position={[4, 6, 5]} intensity={1.3} color="#38bdf8" />
      <directionalLight position={[-4, -2, 3]} intensity={0.8} color="#a855f7" />

      <TimelineCurve3D
        milestones={milestones}
        selectedIndex={selectedIndex}
        onSelect={onSelect}
        reducedMotion={reducedMotion}
      />

      {!reducedMotion && (
        <Sparkles
          count={device === 'mobile' ? 14 : 28}
          scale={[8.6, 3.2, 3]}
          size={1.6}
          speed={0.26}
          opacity={0.5}
          color="#38bdf8"
        />
      )}

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.7}
      />
    </Canvas>
  );
}
