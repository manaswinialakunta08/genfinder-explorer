import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useViewportProfile } from '../../hooks/useSpatialMotion.js';
import CanvasFallbackBoundary from '../CanvasFallbackBoundary.jsx';
import CustomizableCake3D, { FloatingBalloons } from '../CustomizableCake3D.jsx';

/* A. Superhero Universe — Original heroic skyline, red/blue lighting, web-inspired radial arcs */
function SuperheroEnvironment({ reducedMotion }) {
  const towers = useMemo(
    () => [
      { pos: [-4.6, 0.6, -4.4], h: 4.4, w: 0.95, glow: '#ef4444' },
      { pos: [-3.2, 0.2, -5.2], h: 3.6, w: 0.85, glow: '#3b82f6' },
      { pos: [-1.4, 0.9, -5.8], h: 5.2, w: 1.05, glow: '#38bdf8' },
      { pos: [1.8, 0.7, -5.5], h: 4.8, w: 1.0, glow: '#ef4444' },
      { pos: [3.6, 0.3, -4.9], h: 3.9, w: 0.9, glow: '#3b82f6' },
      { pos: [4.9, 0.8, -4.1], h: 4.6, w: 0.95, glow: '#ef4444' },
    ],
    []
  );

  return (
    <group>
      <fog attach="fog" args={['#090d24', 8, 22]} />
      <directionalLight position={[-5, 6, 4]} intensity={1.5} color="#ef4444" />
      <directionalLight position={[5, 6, 4]} intensity={1.5} color="#3b82f6" />

      {/* City Skyline */}
      {towers.map((t, idx) => (
        <group key={idx} position={t.pos}>
          <mesh>
            <boxGeometry args={[t.w, t.h, t.w]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, t.h * 0.2, t.w * 0.51]}>
            <planeGeometry args={[t.w * 0.65, t.h * 0.55]} />
            <meshBasicMaterial color={t.glow} transparent opacity={0.35} />
          </mesh>
        </group>
      ))}

      {/* Web-inspired geometric arches */}
      {[2.6, 3.3, 4.0].map((r, i) => (
        <mesh key={i} position={[0, 0.4, -3.5]} rotation={[0, 0, Math.PI / 10]}>
          <torusGeometry args={[r, 0.02, 8, 40, Math.PI]} />
          <meshStandardMaterial color="#e2e8f0" emissive="#38bdf8" emissiveIntensity={0.45} />
        </mesh>
      ))}

      {!reducedMotion && (
        <Sparkles count={35} scale={[9, 5, 6]} size={2.2} speed={0.5} color="#ef4444" />
      )}
    </group>
  );
}

/* B. Dream Garden — Pastel floral garden, animated butterflies, fairy lights */
function Butterfly({ position, color, index, reducedMotion }) {
  const leftWing = useRef();
  const rightWing = useRef();
  const root = useRef();

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const flap = Math.sin(t * 9 + index * 2.1) * 0.7;
    if (leftWing.current) leftWing.current.rotation.y = flap;
    if (rightWing.current) rightWing.current.rotation.y = -flap;
    if (root.current) {
      root.current.position.y = position[1] + Math.sin(t * 1.8 + index) * 0.25;
      root.current.position.x = position[0] + Math.cos(t * 0.9 + index) * 0.3;
    }
  });

  return (
    <group ref={root} position={position}>
      <mesh ref={leftWing} position={[-0.1, 0, 0]}>
        <circleGeometry args={[0.14, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={rightWing} position={[0.1, 0, 0]}>
        <circleGeometry args={[0.14, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function DreamGardenEnvironment({ reducedMotion }) {
  const flowers = useMemo(
    () => [
      { pos: [-2.7, -0.7, -1.6], color: '#f472b6' },
      { pos: [-2.1, -0.75, -2.4], color: '#fbcfe8' },
      { pos: [2.6, -0.68, -1.7], color: '#c084fc' },
      { pos: [2.1, -0.72, -2.5], color: '#f472b6' },
      { pos: [-3.1, -0.66, 0.4], color: '#f9a8d4' },
      { pos: [3.0, -0.66, 0.3], color: '#ddd6fe' },
    ],
    []
  );

  return (
    <group>
      <directionalLight position={[4, 7, 4]} intensity={1.35} color="#fbcfe8" />
      <pointLight position={[0, 2, -2]} intensity={1.1} color="#f472b6" />

      {/* Meadow disc */}
      <mesh position={[0, -0.95, -0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[5.5, 48]} />
        <meshStandardMaterial color="#1f2937" emissive="#31103d" emissiveIntensity={0.4} roughness={0.7} />
      </mesh>

      {/* Stylized 3D Flowers */}
      {flowers.map((f, idx) => (
        <group key={idx} position={f.pos}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.03, 0.035, 0.5, 8]} />
            <meshStandardMaterial color="#34d399" />
          </mesh>
          <mesh position={[0, 0.54, 0]}>
            <dodecahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial color={f.color} emissive={f.color} emissiveIntensity={0.45} />
          </mesh>
        </group>
      ))}

      {/* Fairy light arch */}
      <mesh position={[0, 0.75, -2.8]}>
        <torusGeometry args={[2.9, 0.02, 8, 48, Math.PI]} />
        <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={1.2} />
      </mesh>

      <Butterfly position={[-1.7, 1.4, -0.8]} color="#f472b6" index={0} reducedMotion={reducedMotion} />
      <Butterfly position={[1.8, 1.6, -1.1]} color="#c084fc" index={1} reducedMotion={reducedMotion} />

      {!reducedMotion && (
        <Sparkles count={38} scale={[8, 4, 6]} size={2} speed={0.35} color="#fbcfe8" />
      )}
    </group>
  );
}

/* C. Fantasy Kingdom — Enchanted castle, floating islands, golden stars */
function FantasyKingdomEnvironment({ reducedMotion }) {
  const starRingRef = useRef();
  useFrame((state) => {
    if (!reducedMotion && starRingRef.current) {
      starRingRef.current.rotation.y = state.clock.getElapsedTime() * 0.25;
    }
  });

  return (
    <group>
      <directionalLight position={[4, 8, 4]} intensity={1.4} color="#c084fc" />
      <pointLight position={[0, 3, -3.5]} intensity={1.4} color="#fbbf24" />

      {/* Enchanted Castle Keep in mid-background */}
      <group position={[0, -0.4, -4.6]}>
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[1.6, 2.2, 1.2]} />
          <meshStandardMaterial color="#312e81" emissive="#4c1d95" emissiveIntensity={0.35} />
        </mesh>
        {[-1.1, 1.1].map((x, idx) => (
          <group key={idx} position={[x, 1.3, 0]}>
            <mesh>
              <cylinderGeometry args={[0.35, 0.4, 2.6, 16]} />
              <meshStandardMaterial color="#3730a3" />
            </mesh>
            <mesh position={[0, 1.75, 0]}>
              <coneGeometry args={[0.48, 1.0, 16]} />
              <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.4} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 2.85, 0]}>
          <coneGeometry args={[0.62, 1.25, 16]} />
          <meshStandardMaterial color="#a855f7" emissive="#7c3aed" emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* Floating side sky islands */}
      {[-3.4, 3.4].map((x, i) => (
        <Float key={i} speed={reducedMotion ? 0 : 1.4} floatIntensity={0.35} position={[x, 0.35, -3.2]}>
          <mesh>
            <cylinderGeometry args={[0.9, 0.35, 0.45, 14]} />
            <meshStandardMaterial color="#1e1b4b" emissive="#4f46e5" emissiveIntensity={0.35} />
          </mesh>
        </Float>
      ))}

      <group ref={starRingRef} position={[0, 1.6, -2.5]}>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 3.1, Math.sin(a * 2) * 0.4, Math.sin(a) * 1.4]}>
              <octahedronGeometry args={[0.15, 0]} />
              <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={1.4} />
            </mesh>
          );
        })}
      </group>

      {!reducedMotion && (
        <Sparkles count={40} scale={[9, 5, 7]} size={2.2} speed={0.3} color="#fde68a" />
      )}
    </group>
  );
}

/* D. Galaxy World — Ringed planets, stars, cosmic nebula */
function GalaxyWorldEnvironment({ reducedMotion }) {
  const planetRef = useRef();
  useFrame((state) => {
    if (!reducedMotion && planetRef.current) {
      planetRef.current.rotation.y = state.clock.getElapsedTime() * 0.16;
    }
  });

  return (
    <group>
      <Stars radius={35} depth={25} count={750} factor={3} saturation={0.5} fade speed={reducedMotion ? 0 : 0.4} />
      <directionalLight position={[5, 6, 4]} intensity={1.3} color="#38bdf8" />
      <pointLight position={[-4, 3, -3]} intensity={1.1} color="#a855f7" />

      {/* Ringed Planet */}
      <group ref={planetRef} position={[-3.3, 1.65, -4.5]}>
        <mesh>
          <sphereGeometry args={[0.95, 28, 28]} />
          <meshStandardMaterial color="#3b82f6" emissive="#1d4ed8" emissiveIntensity={0.45} roughness={0.4} />
        </mesh>
        <mesh rotation={[Math.PI / 2.6, 0.3, 0]}>
          <ringGeometry args={[1.28, 1.82, 48]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Violet Moon */}
      <mesh position={[3.2, 1.4, -4.2]}>
        <sphereGeometry args={[0.52, 24, 24]} />
        <meshStandardMaterial color="#c084fc" emissive="#7c3aed" emissiveIntensity={0.55} />
      </mesh>

      {!reducedMotion && (
        <Sparkles count={45} scale={[9, 5, 7]} size={2} speed={0.3} color="#22d3ee" />
      )}
    </group>
  );
}

/* E. Luxury Celebration — Black & Gold gala architecture & shimmering gold particles */
function LuxuryEnvironment({ reducedMotion }) {
  const ringRef = useRef();
  useFrame((state) => {
    if (!reducedMotion && ringRef.current) {
      ringRef.current.rotation.y = state.clock.getElapsedTime() * 0.25;
    }
  });

  return (
    <group>
      <directionalLight position={[4, 8, 5]} intensity={1.7} color="#fde68a" />
      <pointLight position={[-3, 3, 2]} intensity={1.1} color="#f59e0b" />

      {/* Obsidian & Gold Stage Floor */}
      <mesh position={[0, -0.92, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.8, 48]} />
        <meshStandardMaterial color="#09090b" roughness={0.18} metalness={0.85} />
      </mesh>
      <mesh position={[0, -0.9, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.1, 2.25, 48]} />
        <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.65} metalness={0.9} side={THREE.DoubleSide} />
      </mesh>

      {/* Gold Gala Pillars */}
      {[-3.2, -1.9, 1.9, 3.2].map((x, idx) => (
        <mesh key={idx} position={[x, 0.8, -3.6]}>
          <cylinderGeometry args={[0.14, 0.16, 3.8, 18]} />
          <meshStandardMaterial color="#f59e0b" emissive="#92400e" emissiveIntensity={0.25} metalness={0.9} roughness={0.18} />
        </mesh>
      ))}

      {/* Golden Chandelier Ring */}
      <group ref={ringRef} position={[0, 2.55, -1.6]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.9, 0.04, 14, 48]} />
          <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={0.85} metalness={0.9} />
        </mesh>
      </group>

      {!reducedMotion && (
        <Sparkles count={42} scale={[8, 4.5, 6]} size={2.1} speed={0.28} color="#fde68a" />
      )}
    </group>
  );
}

/* F. Pastel Paradise — Soft pastel platform, balloon clusters & cozy atmosphere */
function PastelParadiseEnvironment({ reducedMotion }) {
  return (
    <group>
      <directionalLight position={[4, 7, 5]} intensity={1.45} color="#fff1f2" />
      <pointLight position={[-3, 3, 2]} intensity={0.9} color="#93c5fd" />

      <mesh position={[0, -0.92, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[5.0, 48]} />
        <meshStandardMaterial color="#312e81" emissive="#4338ca" emissiveIntensity={0.25} roughness={0.5} />
      </mesh>

      {/* Pastel festive arch */}
      <mesh position={[0, 0.35, -3.2]}>
        <torusGeometry args={[2.8, 0.08, 14, 48, Math.PI]} />
        <meshStandardMaterial color="#f9a8d4" emissive="#f472b6" emissiveIntensity={0.35} />
      </mesh>

      <FloatingBalloons
        colors={['#f9a8d4', '#93c5fd', '#6ee7b7', '#fde68a']}
        reducedMotion={reducedMotion}
      />

      {!reducedMotion && (
        <Sparkles count={32} scale={[8, 4.5, 6]} size={2} speed={0.32} color="#a7f3d0" />
      )}
    </group>
  );
}

function UniverseEnvironmentSwitch({ themeId, reducedMotion }) {
  switch (themeId) {
    case 'superhero':
      return <SuperheroEnvironment reducedMotion={reducedMotion} />;
    case 'dream-garden':
      return <DreamGardenEnvironment reducedMotion={reducedMotion} />;
    case 'fantasy-kingdom':
      return <FantasyKingdomEnvironment reducedMotion={reducedMotion} />;
    case 'luxury-celebration':
      return <LuxuryEnvironment reducedMotion={reducedMotion} />;
    case 'pastel-paradise':
      return <PastelParadiseEnvironment reducedMotion={reducedMotion} />;
    case 'galaxy-world':
    default:
      return <GalaxyWorldEnvironment reducedMotion={reducedMotion} />;
  }
}

export default function BirthdayUniverseScene3D({
  themeId = 'galaxy-world',
  showCake = true,
  cakeConfig,
  candlesLit = true,
  cutActive = false,
  confettiBurstKey = 0,
  autoRotate = true,
  height = 430,
  cameraPosition = [3.1, 2.2, 3.85],
}) {
  const { device, reducedMotion } = useViewportProfile();

  return (
    <div className="gf-universe-canvas" style={{ height }}>
      <CanvasFallbackBoundary
        loadingLabel="Entering 3D Birthday Universe..."
        fallback={
          <div className="gf-canvas-fallback">
            <div style={{ fontWeight: 800, fontSize: '1.15rem', color: '#f8fafc' }}>
              3D Birthday Universe Preview
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.88rem', maxWidth: 290 }}>
              WebGL is unavailable on this browser. All birthday room customization, countdowns, and wishes remain active.
            </p>
          </div>
        }
      >
        <Canvas
          shadows={device !== 'mobile'}
          dpr={device === 'mobile' ? [1, 1.3] : [1, 1.8]}
          camera={{ position: cameraPosition, fov: 42 }}
          gl={{ alpha: true, antialias: true }}
        >
          <ambientLight intensity={0.75} />
          <UniverseEnvironmentSwitch themeId={themeId} reducedMotion={reducedMotion} />

          {showCake && (
            <>
              <Float
                speed={reducedMotion ? 0 : 1.3}
                rotationIntensity={reducedMotion ? 0 : 0.05}
                floatIntensity={reducedMotion ? 0 : 0.18}
              >
                <CustomizableCake3D
                  cakeConfig={cakeConfig}
                  candlesLit={candlesLit}
                  cutActive={cutActive}
                  confettiBurstKey={confettiBurstKey}
                  reducedMotion={reducedMotion}
                />
              </Float>

              {themeId !== 'pastel-paradise' && (
                <FloatingBalloons
                  colors={[
                    cakeConfig?.ribbonColor || '#22d3ee',
                    cakeConfig?.decorationColor || '#a855f7',
                    '#fbbf24',
                    '#f472b6',
                  ]}
                  reducedMotion={reducedMotion}
                />
              )}
            </>
          )}

          <ContactShadows
            position={[0, -0.92, 0]}
            opacity={0.45}
            scale={6}
            blur={2.4}
            far={3.5}
            color="#020617"
          />

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={autoRotate && !reducedMotion}
            autoRotateSpeed={showCake ? 0.85 : 1.1}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={Math.PI / 2.05}
          />
        </Canvas>
      </CanvasFallbackBoundary>
    </div>
  );
}
