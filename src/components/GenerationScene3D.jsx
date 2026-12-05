import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls, Sparkles } from '@react-three/drei';
import { Layers } from 'lucide-react';
import { useViewportProfile } from '../hooks/useSpatialMotion.js';
import CanvasFallbackBoundary from './CanvasFallbackBoundary.jsx';

function GenerationSculpture({ generation, reducedMotion }) {
  const rootRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const revealScale = useRef(0.2);

  useEffect(() => {
    revealScale.current = 0.2;
  }, [generation.id]);

  const nodes = useMemo(() => {
    const pts = [];
    const count = 7;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      pts.push([Math.cos(angle) * 1.44, Math.sin(angle * 2) * 0.26, Math.sin(angle) * 1.44]);
    }
    return pts;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    revealScale.current += (1 - revealScale.current) * Math.min(1, delta * 5.2);

    if (rootRef.current) {
      rootRef.current.scale.setScalar(reducedMotion ? 1 : revealScale.current);
      if (!reducedMotion) rootRef.current.rotation.y = t * 0.34;
    }
    if (ring1Ref.current && !reducedMotion) {
      ring1Ref.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.65) * 0.2;
      ring1Ref.current.rotation.z = t * 0.35;
    }
    if (ring2Ref.current && !reducedMotion) {
      ring2Ref.current.rotation.y = t * 0.28;
      ring2Ref.current.rotation.x = -Math.PI / 3.4;
    }
  });

  const isModernCohort = ['gen_z', 'gen_alpha', 'gen_beta'].includes(generation.id);

  return (
    <Float
      speed={reducedMotion ? 0 : 1.4}
      rotationIntensity={reducedMotion ? 0 : 0.18}
      floatIntensity={reducedMotion ? 0 : 0.35}
    >
      <group ref={rootRef}>
        {/* Holographic base ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.25, 0]}>
          <ringGeometry args={[0.95, 1.25, 48]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.35} side={2} />
        </mesh>

        {/* Core faceted crystal */}
        <mesh castShadow>
          {isModernCohort ? (
            <icosahedronGeometry args={[0.72, 1]} />
          ) : (
            <octahedronGeometry args={[0.78, 0]} />
          )}
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#6366f1"
            emissiveIntensity={0.65}
            roughness={0.18}
            metalness={0.68}
          />
        </mesh>

        {/* Glowing outer lattice */}
        <mesh scale={1.1}>
          <icosahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial
            color="#a855f7"
            emissive="#a855f7"
            emissiveIntensity={0.45}
            wireframe
            transparent
            opacity={0.55}
          />
        </mesh>

        {/* Orbital rings */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[1.2, 0.036, 16, 64]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={0.45}
            roughness={0.2}
            metalness={0.7}
          />
        </mesh>
        <mesh ref={ring2Ref}>
          <torusGeometry args={[1.48, 0.03, 16, 64]} />
          <meshStandardMaterial
            color="#a855f7"
            emissive="#8b5cf6"
            emissiveIntensity={0.4}
            roughness={0.25}
            metalness={0.6}
          />
        </mesh>

        {/* Constellation nodes */}
        {nodes.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#22d3ee' : '#c084fc'}
              emissive={idx % 2 === 0 ? '#22d3ee' : '#a855f7'}
              emissiveIntensity={0.8}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

function GenerationFallback({ generation }) {
  return (
    <div className="gf-canvas-fallback">
      <div className="gf-fallback-orb">
        <Layers size={34} />
      </div>
      <div style={{ fontWeight: 800, fontSize: '1.08rem', color: '#f8fafc', marginBottom: '0.3rem' }}>
        {generation.name}
      </div>
      <div style={{ fontSize: '0.88rem', color: '#94a3b8' }}>{generation.rangeLabel}</div>
    </div>
  );
}

export default function GenerationScene3D({ generation }) {
  const { device, reducedMotion } = useViewportProfile();

  return (
    <div className="gf-canvas-box" style={{ height: 310 }}>
      <CanvasFallbackBoundary
        loadingLabel="Projecting 3D Generation Hologram..."
        fallback={<GenerationFallback generation={generation} />}
      >
        <Canvas
          dpr={device === 'mobile' ? [1, 1.35] : [1, 1.85]}
          camera={{ position: [0, 0.65, 4.35], fov: 42 }}
          gl={{ alpha: true, antialias: true }}
        >
          <ambientLight intensity={0.7} color="#c7d2fe" />
          <directionalLight position={[4, 5, 4]} intensity={1.3} color="#38bdf8" />
          <directionalLight position={[-4, -2, 3]} intensity={0.9} color="#a855f7" />

          <GenerationSculpture generation={generation} reducedMotion={reducedMotion} />

          {!reducedMotion && (
            <Sparkles
              count={device === 'mobile' ? 12 : 24}
              scale={[4.2, 2.8, 3]}
              size={1.8}
              speed={0.35}
              opacity={0.6}
              color="#38bdf8"
            />
          )}

          <ContactShadows
            position={[0, -1.4, 0]}
            opacity={0.4}
            scale={4.5}
            blur={2.4}
            far={3}
            color="#020617"
          />

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={!reducedMotion}
            autoRotateSpeed={0.95}
          />
        </Canvas>
      </CanvasFallbackBoundary>

      <div className="gf-canvas-controls-bar">
        <span className="gf-canvas-hint">
          {generation.shortName} &middot; {generation.rangeLabel}
        </span>
        <span className="gf-canvas-hint">Drag to inspect</span>
      </div>
    </div>
  );
}
