import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Reusable React Three Fiber 3D Candle with animated glowing flame.
 */
export default function Candle({
  position = [0, 0, 0],
  scale = 1,
  bodyColor = '#ffffff',
  stripeColor = '#22d3ee',
  collarColor = '#e0f2fe',
  lit = true,
  index = 0,
  reducedMotion = false,
  withPointLight = false,
}) {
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
    <group position={position} scale={scale}>
      {/* Candle wax body */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.038, 0.042, 0.44, 16]} />
        <meshStandardMaterial color={bodyColor} roughness={0.3} metalness={0.08} />
      </mesh>

      {/* Decorative stripe band */}
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.041, 0.041, 0.055, 16]} />
        <meshStandardMaterial color={stripeColor} roughness={0.22} metalness={0.42} />
      </mesh>

      {/* Base frosting collar */}
      <mesh position={[0, 0.015, 0]}>
        <cylinderGeometry args={[0.058, 0.066, 0.034, 14]} />
        <meshStandardMaterial color={collarColor} roughness={0.3} />
      </mesh>

      {/* Wick */}
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.007, 0.007, 0.055, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      {/* Animated Flame & Warm Emissive Glow */}
      <group position={[0, 0.54, 0]}>
        <group ref={flameRef}>
          <mesh>
            <coneGeometry args={[0.04, 0.14, 14]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#f97316"
              emissiveIntensity={2.8}
              roughness={0.18}
            />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <coneGeometry args={[0.02, 0.08, 12]} />
            <meshBasicMaterial color="#fef9c3" />
          </mesh>
        </group>

        <mesh ref={haloRef} position={[0, -0.01, 0]}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshBasicMaterial color="#fde68a" transparent opacity={0.34} />
        </mesh>

        {withPointLight && lit && (
          <pointLight color="#fbbf24" intensity={0.9} distance={2.5} decay={2} />
        )}
      </group>
    </group>
  );
}
