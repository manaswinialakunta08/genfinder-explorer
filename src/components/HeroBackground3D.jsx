import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles, Stars } from '@react-three/drei';
import { useViewportProfile } from '../hooks/useSpatialMotion.js';
import CanvasFallbackBoundary from './CanvasFallbackBoundary.jsx';

function CosmicScene({ device, reducedMotion }) {
  const groupRef = useRef();
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion || device !== 'desktop') {
      pointerRef.current = { x: 0, y: 0 };
      return undefined;
    }

    const onMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [device, reducedMotion]);

  const shapes = useMemo(() => {
    const all = [
      { pos: [-5.4, 2.3, -4.5], scale: 0.78, color: '#22d3ee', type: 'torus' },
      { pos: [5.6, -1.9, -5.2], scale: 0.92, color: '#8b5cf6', type: 'ico' },
      { pos: [-4.1, -2.6, -6.2], scale: 0.65, color: '#3b82f6', type: 'oct' },
      { pos: [3.9, 2.7, -5.8], scale: 0.72, color: '#a855f7', type: 'torus' },
      { pos: [0.2, -3.1, -7.2], scale: 0.58, color: '#38bdf8', type: 'ico' },
    ];
    return device === 'mobile' ? all.slice(0, 2) : all;
  }, [device]);

  useFrame((state, delta) => {
    if (!reducedMotion && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.022;
    }
    const targetCamX = device === 'desktop' && !reducedMotion ? pointerRef.current.x * 0.55 : 0;
    const targetCamY = device === 'desktop' && !reducedMotion ? -pointerRef.current.y * 0.35 : 0;

    state.camera.position.x += (targetCamX - state.camera.position.x) * 0.04;
    state.camera.position.y += (targetCamY - state.camera.position.y) * 0.04;
    state.camera.lookAt(0, 0, -2);
  });

  const starCount = device === 'mobile' ? 280 : device === 'tablet' ? 520 : 880;
  const sparkleCount = device === 'mobile' ? 16 : 42;

  return (
    <group ref={groupRef}>
      <Stars
        radius={42}
        depth={34}
        count={starCount}
        factor={3.1}
        saturation={0.55}
        fade
        speed={reducedMotion ? 0 : 0.45}
      />

      {!reducedMotion && (
        <Sparkles
          count={sparkleCount}
          scale={[14, 9, 8]}
          size={2.1}
          speed={0.22}
          opacity={0.55}
          color="#38bdf8"
        />
      )}

      {shapes.map((item, idx) => (
        <Float
          key={idx}
          speed={reducedMotion ? 0 : 0.9 + idx * 0.14}
          rotationIntensity={reducedMotion ? 0 : 0.45}
          floatIntensity={reducedMotion ? 0 : 0.55}
          position={item.pos}
        >
          <mesh scale={item.scale}>
            {item.type === 'ico' && <icosahedronGeometry args={[1, 0]} />}
            {item.type === 'oct' && <octahedronGeometry args={[1, 0]} />}
            {item.type === 'torus' && <torusGeometry args={[0.92, 0.14, 14, 34]} />}
            <meshStandardMaterial
              color={item.color}
              emissive={item.color}
              emissiveIntensity={0.38}
              roughness={0.25}
              metalness={0.5}
              transparent
              opacity={0.34}
              wireframe={idx % 2 === 1}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function HeroBackground3D() {
  const { device, reducedMotion } = useViewportProfile();

  return (
    <div className="gf-space-canvas-layer" aria-hidden="true">
      <div className="gf-nebula-glow gf-nebula-left" />
      <div className="gf-nebula-glow gf-nebula-right" />
      <CanvasFallbackBoundary fallback={<div />} loadingLabel="">
        <Canvas
          dpr={device === 'mobile' ? [1, 1.25] : [1, 1.6]}
          camera={{ position: [0, 0, 7.5], fov: 48 }}
          style={{ pointerEvents: 'none' }}
          gl={{ alpha: true, antialias: device !== 'mobile', powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.65} color="#c7d2fe" />
          <directionalLight position={[5, 6, 4]} intensity={1.1} color="#38bdf8" />
          <directionalLight position={[-5, -4, 3]} intensity={0.75} color="#a855f7" />
          <CosmicScene device={device} reducedMotion={reducedMotion} />
        </Canvas>
      </CanvasFallbackBoundary>
    </div>
  );
}
