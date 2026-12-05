import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

const ROAD_CONTROL_POINTS = [
  new THREE.Vector3(0, 0, 8),       // 0.00 Starting Portal
  new THREE.Vector3(-2.6, 0.35, -10), // 0.16 Checkpoint 1: Birth
  new THREE.Vector3(2.5, 0.85, -26),  // 0.29 Checkpoint 2: Childhood
  new THREE.Vector3(-2.4, 0.55, -42), // 0.42 Checkpoint 3: Teenage Years
  new THREE.Vector3(2.7, 1.05, -58),  // 0.56 Checkpoint 4: Adulthood
  new THREE.Vector3(-2.1, 0.75, -74), // 0.69 Checkpoint 5: Later Life
  new THREE.Vector3(2.6, 1.2, -92),   // 0.84 Generation Portal
  new THREE.Vector3(0, 1.5, -114),    // 1.00 Final Birthday Destination
];

function buildLevelRoadData(curve, segments = 180, halfWidth = 1.35) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const leftRailPts = [];
  const rightRailPts = [];
  const dashTransforms = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

    const leftPt = pt.clone().addScaledVector(right, -halfWidth);
    const rightPt = pt.clone().addScaledVector(right, halfWidth);

    positions.push(leftPt.x, leftPt.y, leftPt.z);
    positions.push(rightPt.x, rightPt.y, rightPt.z);
    uvs.push(0, t * 20, 1, t * 20);

    leftRailPts.push(leftPt.clone().add(new THREE.Vector3(0, 0.05, 0)));
    rightRailPts.push(rightPt.clone().add(new THREE.Vector3(0, 0.05, 0)));

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2);
      indices.push(base + 1, base + 3, base + 2);
    }

    if (i % 4 === 0 && i < segments) {
      const yaw = Math.atan2(tangent.x, tangent.z);
      dashTransforms.push({
        pos: [pt.x, pt.y + 0.04, pt.z],
        rotY: yaw,
      });
    }
  }

  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roadGeo.setIndex(indices);
  roadGeo.computeVertexNormals();

  const leftCurve = new THREE.CatmullRomCurve3(leftRailPts);
  const rightCurve = new THREE.CatmullRomCurve3(rightRailPts);

  return { roadGeo, leftCurve, rightCurve, dashTransforms };
}

function FloatingIslandBase({ position, radius = 2.6, color = '#22d3ee' }) {
  return (
    <group position={[position.x, position.y - 0.32, position.z]}>
      <mesh>
        <cylinderGeometry args={[radius, radius * 0.62, 0.42, 24]} />
        <meshStandardMaterial
          color="#0c1538"
          emissive="#1e1b4b"
          emissiveIntensity={0.45}
          roughness={0.4}
          metalness={0.6}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.23, 0]}>
        <ringGeometry args={[radius * 0.84, radius * 1.03, 36]} />
        <meshBasicMaterial color={color} transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function StartingPortal({ position, reducedMotion }) {
  const ringRef = useRef();
  useFrame((state) => {
    if (!reducedMotion && ringRef.current) {
      ringRef.current.rotation.z = state.clock.getElapsedTime() * 0.45;
    }
  });

  return (
    <group position={[position.x, position.y + 1.85, position.z - 1.5]}>
      <mesh>
        <torusGeometry args={[2.55, 0.08, 16, 64]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.1} />
      </mesh>
      <mesh ref={ringRef}>
        <torusGeometry args={[2.15, 0.045, 14, 54]} />
        <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={0.95} wireframe />
      </mesh>
      <FloatingIslandBase position={new THREE.Vector3(0, -1.85, 0)} radius={3.1} color="#22d3ee" />
    </group>
  );
}

function ChildhoodCluster({ position, reducedMotion }) {
  const clusterRef = useRef();
  useFrame((state) => {
    if (!reducedMotion && clusterRef.current) {
      clusterRef.current.rotation.y = state.clock.getElapsedTime() * 0.6;
    }
  });

  return (
    <group position={[position.x, position.y, position.z]}>
      <FloatingIslandBase position={new THREE.Vector3(0, 0, 0)} radius={2.4} color="#38bdf8" />
      <group ref={clusterRef} position={[2.2, 1.35, 0]}>
        <Float speed={reducedMotion ? 0 : 2.1} floatIntensity={0.4}>
          <mesh position={[-0.45, 0.2, 0]}>
            <boxGeometry args={[0.42, 0.42, 0.42]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.65} />
          </mesh>
          <mesh position={[0.45, 0.55, 0.2]}>
            <octahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial color="#c084fc" emissive="#9333ea" emissiveIntensity={0.75} />
          </mesh>
          <mesh position={[0.1, -0.2, -0.35]}>
            <sphereGeometry args={[0.26, 18, 18]} />
            <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={0.75} />
          </mesh>
        </Float>
      </group>
    </group>
  );
}

function TeenagePortal({ position, reducedMotion }) {
  const innerRef = useRef();
  useFrame((state) => {
    if (!reducedMotion && innerRef.current) {
      innerRef.current.rotation.z = -state.clock.getElapsedTime() * 0.65;
    }
  });

  return (
    <group position={[position.x, position.y, position.z]}>
      <FloatingIslandBase position={new THREE.Vector3(0, 0, 0)} radius={2.5} color="#a855f7" />
      <group position={[0, 1.9, 0]}>
        <mesh>
          <torusGeometry args={[2.35, 0.07, 14, 56]} />
          <meshStandardMaterial color="#a855f7" emissive="#9333ea" emissiveIntensity={1.1} />
        </mesh>
        <mesh ref={innerRef}>
          <torusGeometry args={[1.95, 0.04, 12, 48]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.95} />
        </mesh>
      </group>
    </group>
  );
}

function AdulthoodGateway({ position }) {
  return (
    <group position={[position.x, position.y, position.z]}>
      <FloatingIslandBase position={new THREE.Vector3(0, 0, 0)} radius={2.7} color="#3b82f6" />
      {/* Left & right futuristic gateway pillars */}
      <mesh position={[-2.1, 1.85, 0]}>
        <boxGeometry args={[0.24, 3.7, 0.24]} />
        <meshStandardMaterial color="#1e3a8a" emissive="#3b82f6" emissiveIntensity={0.85} />
      </mesh>
      <mesh position={[2.1, 1.85, 0]}>
        <boxGeometry args={[0.24, 3.7, 0.24]} />
        <meshStandardMaterial color="#1e3a8a" emissive="#3b82f6" emissiveIntensity={0.85} />
      </mesh>
      {/* Top beam */}
      <mesh position={[0, 3.7, 0]}>
        <boxGeometry args={[4.5, 0.24, 0.28]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.1} />
      </mesh>
      <mesh position={[0, 2.2, 0]}>
        <torusGeometry args={[2.2, 0.045, 12, 6]} />
        <meshStandardMaterial color="#a855f7" emissive="#8b5cf6" emissiveIntensity={0.9} />
      </mesh>
    </group>
  );
}

function LaterLifeSanctuary({ position, reducedMotion }) {
  const ringRef = useRef();
  useFrame((state) => {
    if (!reducedMotion && ringRef.current) {
      ringRef.current.rotation.y = state.clock.getElapsedTime() * 0.3;
    }
  });
  return (
    <group position={[position.x, position.y, position.z]}>
      <FloatingIslandBase position={new THREE.Vector3(0, 0, 0)} radius={2.65} color="#c084fc" />
      <group ref={ringRef} position={[0, 1.65, 0]}>
        <mesh rotation={[Math.PI / 6, 0, 0]}>
          <torusGeometry args={[2.15, 0.045, 14, 52]} />
          <meshStandardMaterial color="#ddd6fe" emissive="#a855f7" emissiveIntensity={0.85} />
        </mesh>
      </group>
    </group>
  );
}

function YouAreHereBeacon({ position, visible, reducedMotion }) {
  const haloRef = useRef();
  const orbRef = useRef();
  useFrame((state) => {
    if (!visible || reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 1.1;
      const s = 1 + Math.sin(t * 3.2) * 0.12;
      haloRef.current.scale.setScalar(s);
    }
    if (orbRef.current) {
      orbRef.current.position.y = 2.15 + Math.sin(t * 2.4) * 0.18;
    }
  });

  if (!visible) return null;

  return (
    <group position={[position.x, position.y, position.z]}>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.07, 0.18, 3.2, 16]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.48} />
      </mesh>
      <mesh ref={orbRef} position={[0, 2.15, 0]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial color="#ffffff" emissive="#22d3ee" emissiveIntensity={1.6} />
      </mesh>
      <mesh ref={haloRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
        <ringGeometry args={[1.4, 1.72, 42]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.72} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function GenerationPortalMonument({ position, visible, reducedMotion }) {
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const coreRef = useRef();

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.65;
    if (ring2Ref.current) ring2Ref.current.rotation.y = t * 0.5;
    if (coreRef.current) coreRef.current.rotation.y = -t * 0.55;
  });

  return (
    <group position={[position.x, position.y, position.z]}>
      <FloatingIslandBase position={new THREE.Vector3(0, 0, 0)} radius={3.0} color="#22d3ee" />
      <group position={[2.4, 1.9, 0]} scale={visible ? 1 : 0.72}>
        <mesh ref={ring1Ref}>
          <torusGeometry args={[1.65, 0.06, 16, 56]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.1} />
        </mesh>
        <mesh ref={ring2Ref} rotation={[Math.PI / 4, 0, 0]}>
          <torusGeometry args={[1.3, 0.04, 14, 48]} />
          <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={1.0} />
        </mesh>
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color="#67e8f9" emissive="#6366f1" emissiveIntensity={0.9} metalness={0.6} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

function BirthdayDestinationMonument({ position, reducedMotion }) {
  const cakeSpinRef = useRef();
  useFrame((state) => {
    if (!reducedMotion && cakeSpinRef.current) {
      cakeSpinRef.current.rotation.y = state.clock.getElapsedTime() * 0.35;
    }
  });

  return (
    <group position={[position.x, position.y, position.z]}>
      <FloatingIslandBase position={new THREE.Vector3(0, 0, 0)} radius={4.2} color="#22d3ee" />
      <group ref={cakeSpinRef} position={[0, 0.38, 0]}>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[1.25, 1.3, 0.6, 36]} />
          <meshStandardMaterial color="#f8fafc" emissive="#312e81" emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.85, 0.88, 0.5, 36]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#0284c7" emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[0, 1.38, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.45, 12]} />
          <meshStandardMaterial color="#22d3ee" />
        </mesh>
        <mesh position={[0, 1.7, 0]}>
          <coneGeometry args={[0.07, 0.2, 12]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f97316" emissiveIntensity={2.8} />
        </mesh>
        <pointLight position={[0, 2.1, 0]} color="#fbbf24" intensity={2.6} distance={9} />
      </group>
    </group>
  );
}

function JourneyCameraRig({ curve, scrollProgressRef, journeyActive, device, reducedMotion }) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const smoothedT = useRef(0);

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

  useFrame((state, delta) => {
    const targetT = journeyActive ? Math.max(0, Math.min(0.95, scrollProgressRef.current * 0.95)) : 0;
    const lerpSpeed = reducedMotion ? 1 : Math.min(1, delta * 4.5);
    smoothedT.current += (targetT - smoothedT.current) * lerpSpeed;

    const u = smoothedT.current;
    const roadPt = curve.getPointAt(u);
    const lookPt = curve.getPointAt(Math.min(1, u + 0.09));

    const px = device === 'desktop' && !reducedMotion ? pointerRef.current.x * 0.7 : 0;
    const py = device === 'desktop' && !reducedMotion ? -pointerRef.current.y * 0.35 : 0;

    state.camera.position.set(roadPt.x + px, roadPt.y + 2.8 + py, roadPt.z + 8.5);
    state.camera.lookAt(lookPt.x + px * 0.3, lookPt.y + 1.0, lookPt.z - 2.0);
  });

  return null;
}

function JourneyScene({ scrollProgressRef, journeyActive, youAreHereT, revealStep, device, reducedMotion }) {
  const { curve, roadGeo, leftCurve, rightCurve, dashTransforms, landmarks, youAreHerePos } = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(ROAD_CONTROL_POINTS);
    const data = buildLevelRoadData(c, device === 'mobile' ? 110 : 170, 1.38);
    return {
      curve: c,
      ...data,
      landmarks: {
        start: c.getPointAt(0.0),
        birth: c.getPointAt(0.16),
        childhood: c.getPointAt(0.29),
        teenage: c.getPointAt(0.42),
        adulthood: c.getPointAt(0.56),
        laterLife: c.getPointAt(0.69),
        generation: c.getPointAt(0.84),
        birthday: c.getPointAt(1.0),
      },
      youAreHerePos: c.getPointAt(Math.max(0.12, Math.min(0.72, youAreHereT))),
    };
  }, [device, youAreHereT]);

  const starCount = device === 'mobile' ? 320 : device === 'tablet' ? 600 : 1050;
  const sparkleCount = device === 'mobile' ? 18 : 55;

  return (
    <>
      <ambientLight intensity={0.62} color="#c7d2fe" />
      <directionalLight position={[8, 14, 12]} intensity={1.2} color="#38bdf8" />
      <directionalLight position={[-10, 6, -30]} intensity={0.9} color="#a855f7" />
      <fog attach="fog" args={['#050816', 22, 115]} />

      <Stars
        radius={75}
        depth={65}
        count={starCount}
        factor={3.4}
        saturation={0.55}
        fade
        speed={reducedMotion ? 0 : 0.45}
      />

      {!reducedMotion && (
        <Sparkles
          count={sparkleCount}
          scale={[24, 12, 110]}
          position={[0, 3, -45]}
          size={2.3}
          speed={0.28}
          opacity={0.55}
          color="#38bdf8"
        />
      )}

      {/* Main Curved Glowing 3D Road */}
      <group>
        <mesh geometry={roadGeo}>
          <meshStandardMaterial
            color="#0b1437"
            emissive={journeyActive ? '#1e3a8a' : '#0f172a'}
            emissiveIntensity={journeyActive ? 0.65 : 0.3}
            roughness={0.28}
            metalness={0.65}
            transparent
            opacity={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Glowing Cyan Left Rail */}
        <mesh>
          <tubeGeometry args={[leftCurve, device === 'mobile' ? 100 : 160, 0.055, 8, false]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.2} />
        </mesh>

        {/* Glowing Violet Right Rail */}
        <mesh>
          <tubeGeometry args={[rightCurve, device === 'mobile' ? 100 : 160, 0.055, 8, false]} />
          <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={1.1} />
        </mesh>

        {/* Center energy dashes */}
        {dashTransforms.map((d, idx) => (
          <mesh key={idx} position={d.pos} rotation={[0, d.rotY, 0]}>
            <boxGeometry args={[0.14, 0.025, 0.95]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? '#67e8f9' : '#c084fc'}
              transparent
              opacity={journeyActive ? 0.85 : 0.4}
            />
          </mesh>
        ))}
      </group>

      {/* Road Landmarks & Portals */}
      <StartingPortal position={landmarks.start} reducedMotion={reducedMotion} />

      {revealStep >= 1 && (
        <FloatingIslandBase position={landmarks.birth} radius={2.3} color="#22d3ee" />
      )}
      {revealStep >= 2 && (
        <ChildhoodCluster position={landmarks.childhood} reducedMotion={reducedMotion} />
      )}
      {revealStep >= 3 && (
        <TeenagePortal position={landmarks.teenage} reducedMotion={reducedMotion} />
      )}
      {revealStep >= 4 && <AdulthoodGateway position={landmarks.adulthood} />}
      {revealStep >= 5 && (
        <LaterLifeSanctuary position={landmarks.laterLife} reducedMotion={reducedMotion} />
      )}

      <YouAreHereBeacon
        position={youAreHerePos}
        visible={journeyActive && revealStep >= 4}
        reducedMotion={reducedMotion}
      />

      <GenerationPortalMonument
        position={landmarks.generation}
        visible={journeyActive && revealStep >= 5}
        reducedMotion={reducedMotion}
      />

      <BirthdayDestinationMonument position={landmarks.birthday} reducedMotion={reducedMotion} />

      <JourneyCameraRig
        curve={curve}
        scrollProgressRef={scrollProgressRef}
        journeyActive={journeyActive}
        device={device}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default function JourneyWorld3D({
  scrollProgressRef,
  journeyActive,
  youAreHereT,
  revealStep,
  device,
  reducedMotion,
}) {
  return (
    <Canvas
      dpr={device === 'mobile' ? [1, 1.25] : [1, 1.6]}
      camera={{ position: [0, 2.8, 16.5], fov: 48 }}
      style={{ pointerEvents: 'none' }}
      gl={{ alpha: true, antialias: device !== 'mobile', powerPreference: 'high-performance' }}
    >
      <JourneyScene
        scrollProgressRef={scrollProgressRef}
        journeyActive={journeyActive}
        youAreHereT={youAreHereT}
        revealStep={revealStep}
        device={device}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
