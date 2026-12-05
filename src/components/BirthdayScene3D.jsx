import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls, Sparkles } from '@react-three/drei';
import { Cake, Flame, RotateCw, Sparkles as SparklesIcon } from 'lucide-react';
import { useViewportProfile } from '../hooks/useSpatialMotion.js';
import CanvasFallbackBoundary from './CanvasFallbackBoundary.jsx';

function Candle({ position, bodyColor, stripeColor, lit, index, reducedMotion }) {
  const flameRef = useRef();
  const haloRef = useRef();

  useFrame((state) => {
    if (!lit || reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (flameRef.current && haloRef.current) {
      const flicker = 1 + Math.sin(t * 10 + index * 1.9) * 0.14 + Math.cos(t * 16 + index) * 0.06;
      flameRef.current.scale.set(0.96, flicker, 0.96);
      flameRef.current.rotation.z = Math.sin(t * 5.2 + index) * 0.08;
      haloRef.current.scale.setScalar(1 + Math.sin(t * 7.5 + index) * 0.18);
    }
  });

  return (
    <group position={position}>
      {/* Wax cylinder */}
      <mesh position={[0, 0.23, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.044, 0.46, 16]} />
        <meshStandardMaterial color={bodyColor} roughness={0.28} metalness={0.08} />
      </mesh>
      {/* Decorative metallic band */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.043, 0.043, 0.06, 16]} />
        <meshStandardMaterial color={stripeColor} roughness={0.22} metalness={0.45} />
      </mesh>
      {/* Base frosting cup */}
      <mesh position={[0, 0.015, 0]}>
        <cylinderGeometry args={[0.06, 0.068, 0.035, 14]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.3} />
      </mesh>
      {/* Wick */}
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.007, 0.007, 0.055, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      {lit && (
        <group position={[0, 0.56, 0]}>
          {/* Outer amber-orange flame */}
          <mesh ref={flameRef}>
            <coneGeometry args={[0.042, 0.145, 14]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#f97316"
              emissiveIntensity={2.8}
              roughness={0.18}
            />
          </mesh>
          {/* Bright inner flame core */}
          <mesh position={[0, -0.02, 0]}>
            <coneGeometry args={[0.02, 0.08, 12]} />
            <meshBasicMaterial color="#fef9c3" />
          </mesh>
          {/* Soft warm glow halo */}
          <mesh ref={haloRef} position={[0, -0.01, 0]}>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshBasicMaterial color="#fde68a" transparent opacity={0.34} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function RealisticBirthdayCake({ candlesLit, isBirthdayToday, reducedMotion }) {
  const entranceRef = useRef();
  const flameLightRef = useRef();
  const haloRingRef = useRef();
  const entranceProgress = useRef(0);

  useEffect(() => {
    entranceProgress.current = 0;
  }, []);

  const bottomPearls = useMemo(() => {
    const items = [];
    const count = 22;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      items.push([Math.cos(a) * 1.16, -0.25, Math.sin(a) * 1.16]);
    }
    return items;
  }, []);

  const middlePearls = useMemo(() => {
    const items = [];
    const count = 18;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      items.push([Math.cos(a) * 0.87, 0.31, Math.sin(a) * 0.87]);
    }
    return items;
  }, []);

  const topPearls = useMemo(() => {
    const items = [];
    const count = 14;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      items.push([Math.cos(a) * 0.61, 0.81, Math.sin(a) * 0.61]);
    }
    return items;
  }, []);

  const sprinkles = useMemo(() => {
    const items = [];
    const colors = ['#22d3ee', '#a855f7', '#fbbf24', '#38bdf8', '#f472b6'];
    for (let i = 0; i < 24; i += 1) {
      const angle = (i / 24) * Math.PI * 2 + 0.15;
      const radius = 0.18 + (i % 3) * 0.13;
      items.push({
        pos: [Math.cos(angle) * radius, 1.19, Math.sin(angle) * radius],
        rot: [0.3, angle * 1.4, 0.5],
        color: colors[i % colors.length],
      });
    }
    return items;
  }, []);

  const candleLayout = useMemo(() => {
    const specs = [
      { pos: [0, 1.18, 0], bodyColor: '#f8fafc', stripeColor: '#22d3ee' },
    ];
    const bodyColors = ['#e0f2fe', '#ede9fe', '#dbeafe', '#fae8ff', '#cffafe', '#e0e7ff'];
    const stripeColors = ['#06b6d4', '#8b5cf6', '#3b82f6', '#d946ef', '#22d3ee', '#6366f1'];
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      specs.push({
        pos: [Math.cos(angle) * 0.39, 1.18, Math.sin(angle) * 0.39],
        bodyColor: bodyColors[i],
        stripeColor: stripeColors[i],
      });
    }
    return specs;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    entranceProgress.current = Math.min(1, entranceProgress.current + delta * 1.9);
    const eased = 1 - Math.pow(1 - entranceProgress.current, 3);

    if (entranceRef.current) {
      const s = reducedMotion ? 1 : 0.4 + eased * 0.6;
      entranceRef.current.scale.setScalar(s);
      entranceRef.current.position.y = reducedMotion ? -0.35 : -0.75 + eased * 0.4;
    }
    if (flameLightRef.current) {
      flameLightRef.current.intensity = candlesLit
        ? (isBirthdayToday ? 3.2 : 2.5) + (reducedMotion ? 0 : Math.sin(t * 11) * 0.35)
        : 0;
    }
    if (haloRingRef.current && !reducedMotion) {
      haloRingRef.current.rotation.z = t * 0.35;
    }
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.5}
      rotationIntensity={reducedMotion ? 0 : 0.08}
      floatIntensity={reducedMotion ? 0 : 0.28}
    >
      <group ref={entranceRef} position={[0, -0.35, 0]}>
        {/* Soft glowing holographic platform beneath the cake */}
        <group position={[0, -0.68, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.45, 1.72, 64]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.42} side={2} />
          </mesh>
          <mesh ref={haloRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
            <ringGeometry args={[1.78, 1.9, 64]} />
            <meshBasicMaterial color="#a855f7" transparent opacity={0.34} side={2} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <cylinderGeometry args={[1.55, 1.65, 0.05, 48]} />
            <meshStandardMaterial
              color="#0f172a"
              emissive="#1e3a8a"
              emissiveIntensity={0.45}
              roughness={0.25}
              metalness={0.75}
              transparent
              opacity={0.85}
            />
          </mesh>
        </group>

        {/* Pedestal stand & glass cake platter */}
        <mesh position={[0, -0.51, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.36, 0.54, 0.22, 36]} />
          <meshStandardMaterial color="#1e293b" roughness={0.22} metalness={0.75} />
        </mesh>
        <mesh position={[0, -0.37, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.44, 1.36, 0.08, 48]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.35} />
        </mesh>

        {/* Bottom Cake Tier */}
        <mesh position={[0, -0.04, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.18, 1.2, 0.58, 48]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.42} metalness={0.05} />
        </mesh>
        <mesh position={[0, -0.24, 0]} castShadow>
          <cylinderGeometry args={[1.21, 1.22, 0.12, 48]} />
          <meshStandardMaterial
            color="#312e81"
            emissive="#4f46e5"
            emissiveIntensity={0.25}
            roughness={0.3}
            metalness={0.25}
          />
        </mesh>
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[1.2, 1.18, 0.08, 48]} />
          <meshStandardMaterial color="#c7d2fe" roughness={0.32} />
        </mesh>
        {bottomPearls.map((pos, idx) => (
          <mesh key={`bp-${idx}`} position={pos}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial color="#e0f2fe" roughness={0.25} />
          </mesh>
        ))}

        {/* Middle Cake Tier */}
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.88, 0.9, 0.48, 48]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.38} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.91, 0.92, 0.1, 48]} />
          <meshStandardMaterial
            color="#0284c7"
            emissive="#06b6d4"
            emissiveIntensity={0.28}
            roughness={0.28}
            metalness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.76, 0]} castShadow>
          <cylinderGeometry args={[0.9, 0.88, 0.07, 48]} />
          <meshStandardMaterial color="#bae6fd" roughness={0.28} />
        </mesh>
        {middlePearls.map((pos, idx) => (
          <mesh key={`mp-${idx}`} position={pos}>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial color="#ffffff" roughness={0.22} />
          </mesh>
        ))}

        {/* Top Cake Tier */}
        <mesh position={[0, 0.97, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 0.64, 0.4, 48]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.84, 0]} castShadow>
          <cylinderGeometry args={[0.65, 0.66, 0.08, 48]} />
          <meshStandardMaterial
            color="#7c3aed"
            emissive="#8b5cf6"
            emissiveIntensity={0.3}
            roughness={0.26}
          />
        </mesh>
        <mesh position={[0, 1.17, 0]} castShadow>
          <cylinderGeometry args={[0.635, 0.62, 0.055, 48]} />
          <meshStandardMaterial color="#ddd6fe" roughness={0.25} />
        </mesh>
        {topPearls.map((pos, idx) => (
          <mesh key={`tp-${idx}`} position={pos}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#f0f9ff" roughness={0.2} />
          </mesh>
        ))}

        {/* Sprinkles */}
        {sprinkles.map((s, idx) => (
          <mesh key={`sp-${idx}`} position={s.pos} rotation={s.rot}>
            <capsuleGeometry args={[0.013, 0.045, 4, 8]} />
            <meshStandardMaterial color={s.color} emissive={s.color} emissiveIntensity={0.35} />
          </mesh>
        ))}

        {/* Candles */}
        {candleLayout.map((c, idx) => (
          <Candle
            key={`candle-${idx}`}
            position={c.pos}
            bodyColor={c.bodyColor}
            stripeColor={c.stripeColor}
            lit={candlesLit}
            index={idx}
            reducedMotion={reducedMotion}
          />
        ))}

        <pointLight
          ref={flameLightRef}
          position={[0, 2.05, 0]}
          color="#fbbf24"
          distance={6.5}
          decay={2}
        />
      </group>
    </Float>
  );
}

function CakeFallback({ isBirthdayToday, turningAge }) {
  return (
    <div className="gf-canvas-fallback">
      <div className="gf-fallback-orb">
        <Cake size={38} />
      </div>
      <div style={{ fontWeight: 700, fontSize: '1.08rem', color: '#f8fafc', marginBottom: '0.3rem' }}>
        {isBirthdayToday ? `Happy ${turningAge}th Birthday!` : turningAge !== null ? `Turning ${turningAge}` : '3D Birthday Cake'}
      </div>
      <div style={{ fontSize: '0.86rem', color: '#94a3b8', maxWidth: 270 }}>
        Interactive WebGL 3D view is unavailable on this device. All calculations remain live.
      </div>
    </div>
  );
}

export default function BirthdayScene3D({ isBirthdayToday = false, turningAge = null, variant = 'hero' }) {
  const [candlesLit, setCandlesLit] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const { device, reducedMotion } = useViewportProfile();

  const shouldAutoRotate = autoRotate && !reducedMotion;
  const sparkleCount = device === 'mobile' ? 14 : isBirthdayToday ? 42 : 24;

  return (
    <div className={`gf-cake-stage ${variant === 'hero' ? 'gf-cake-stage-hero' : ''}`}>
      <div className="gf-cake-stage-header">
        <span className="gf-holo-chip">
          <SparklesIcon size={13} />
          {isBirthdayToday
            ? `Happy ${turningAge}th Birthday!`
            : turningAge !== null
              ? `Next Milestone: Turning ${turningAge}`
              : 'Interactive 3D Cake'}
        </span>
        <span className="gf-holo-subtle">Drag to rotate</span>
      </div>

      <div className="gf-canvas-box gf-canvas-box-cake">
        <CanvasFallbackBoundary
          loadingLabel="Igniting 3D Birthday Cake..."
          fallback={<CakeFallback isBirthdayToday={isBirthdayToday} turningAge={turningAge} />}
        >
          <Canvas
            shadows={device !== 'mobile'}
            dpr={device === 'mobile' ? [1, 1.35] : [1, 1.85]}
            camera={{ position: [3.05, 2.25, 3.55], fov: 39 }}
            gl={{ alpha: true, antialias: true }}
          >
            <ambientLight intensity={0.75} color="#dbeafe" />
            <directionalLight
              position={[4, 7, 4]}
              intensity={1.55}
              color="#ffffff"
              castShadow={device !== 'mobile'}
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <directionalLight position={[-4, 3, -3]} intensity={0.85} color="#38bdf8" />
            <pointLight position={[2.2, -0.5, 2.4]} intensity={0.8} color="#a855f7" />

            <RealisticBirthdayCake
              candlesLit={candlesLit}
              isBirthdayToday={isBirthdayToday}
              reducedMotion={reducedMotion}
            />

            {candlesLit && !reducedMotion && (
              <Sparkles
                count={sparkleCount}
                scale={[3.4, 2.4, 3.4]}
                position={[0, 0.8, 0]}
                size={isBirthdayToday ? 2.4 : 1.7}
                speed={0.45}
                opacity={0.7}
                color={isBirthdayToday ? '#fbbf24' : '#38bdf8'}
              />
            )}

            <ContactShadows
              position={[0, -1.06, 0]}
              opacity={0.45}
              scale={5}
              blur={2.3}
              far={3}
              color="#020617"
            />

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              autoRotate={shouldAutoRotate}
              autoRotateSpeed={1.15}
              minPolarAngle={Math.PI / 5}
              maxPolarAngle={Math.PI / 2.05}
            />
          </Canvas>
        </CanvasFallbackBoundary>

        <div className="gf-canvas-controls-bar">
          <span className="gf-canvas-hint">360° Interactive Orbit</span>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button
              type="button"
              className="gf-canvas-action-btn"
              onClick={() => setAutoRotate((prev) => !prev)}
            >
              <RotateCw size={13} />
              {autoRotate ? 'Pause Spin' : 'Auto Spin'}
            </button>
            <button
              type="button"
              className="gf-canvas-action-btn"
              onClick={() => setCandlesLit((prev) => !prev)}
            >
              <Flame size={13} />
              {candlesLit ? 'Blow Out' : 'Relight'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
