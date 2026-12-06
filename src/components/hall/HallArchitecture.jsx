import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import {
  BALLOON_CLUSTER_POSITIONS,
  CAKE_STAGE_POS,
  DANCE_FLOOR_POS,
  TABLE_POSITIONS,
  WISH_BOARD_POS,
} from './hallLayout.js';

const THEME_PALETTES = {
  superhero: {
    wall: '#0f172a',
    trim: '#ef4444',
    floor: '#111827',
    pillar: '#1e3a8a',
    chandelier: '#38bdf8',
    ambient: '#bfdbfe',
    spotA: '#ef4444',
    spotB: '#3b82f6',
    tileA: '#ef4444',
    tileB: '#2563eb',
    bannerBg: '#0f172a',
    bannerBorder: '#ef4444',
    bannerText: '#f8fafc',
  },
  'dream-garden': {
    wall: '#2e1a47',
    trim: '#f472b6',
    floor: '#1f2937',
    pillar: '#581c87',
    chandelier: '#fde68a',
    ambient: '#fbcfe8',
    spotA: '#f472b6',
    spotB: '#c084fc',
    tileA: '#f472b6',
    tileB: '#c084fc',
    bannerBg: '#3b1c54',
    bannerBorder: '#f472b6',
    bannerText: '#fdf2f8',
  },
  'fantasy-kingdom': {
    wall: '#1e1b4b',
    trim: '#fbbf24',
    floor: '#17153b',
    pillar: '#312e81',
    chandelier: '#fbbf24',
    ambient: '#ddd6fe',
    spotA: '#a855f7',
    spotB: '#fbbf24',
    tileA: '#7c3aed',
    tileB: '#fbbf24',
    bannerBg: '#1e1b4b',
    bannerBorder: '#fbbf24',
    bannerText: '#fef3c7',
  },
  'galaxy-world': {
    wall: '#070d26',
    trim: '#22d3ee',
    floor: '#09112b',
    pillar: '#172554',
    chandelier: '#22d3ee',
    ambient: '#c7d2fe',
    spotA: '#22d3ee',
    spotB: '#a855f7',
    tileA: '#06b6d4',
    tileB: '#8b5cf6',
    bannerBg: '#070d26',
    bannerBorder: '#22d3ee',
    bannerText: '#e0f2fe',
  },
  'luxury-celebration': {
    wall: '#09090b',
    trim: '#f59e0b',
    floor: '#111113',
    pillar: '#27272a',
    chandelier: '#fde68a',
    ambient: '#fef3c7',
    spotA: '#f59e0b',
    spotB: '#fde68a',
    tileA: '#d97706',
    tileB: '#fbbf24',
    bannerBg: '#09090b',
    bannerBorder: '#f59e0b',
    bannerText: '#fef3c7',
  },
  'pastel-paradise': {
    wall: '#262354',
    trim: '#f9a8d4',
    floor: '#1e293b',
    pillar: '#3730a3',
    chandelier: '#93c5fd',
    ambient: '#fff1f2',
    spotA: '#f9a8d4',
    spotB: '#6ee7b7',
    tileA: '#f9a8d4',
    tileB: '#6ee7b7',
    bannerBg: '#2e2963',
    bannerBorder: '#6ee7b7',
    bannerText: '#fff1f2',
  },
};

function BirthdayBanner3D({ hostName, palette }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = palette.bannerBg;
      ctx.fillRect(0, 0, 1024, 256);

      ctx.strokeStyle = palette.bannerBorder;
      ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, 996, 228);

      ctx.fillStyle = palette.bannerBorder;
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VIRTUAL BIRTHDAY CELEBRATION HALL', 512, 74);

      ctx.fillStyle = palette.bannerText;
      ctx.font = '800 58px sans-serif';
      ctx.fillText(`HAPPY BIRTHDAY, ${(hostName || 'FRIEND').toUpperCase()}!`, 512, 162);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 24px sans-serif';
      ctx.fillText('Welcome to Your Personalized 3D Universe', 512, 212);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [hostName, palette]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <group position={[0, 5.4, -11.35]}>
      <mesh castShadow>
        <boxGeometry args={[10.4, 2.7, 0.16]} />
        <meshStandardMaterial color={palette.trim} metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <planeGeometry args={[10.0, 2.45]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
}

function Chandelier({ position, color, reducedMotion }) {
  const ref = useRef();
  useFrame((state) => {
    if (!reducedMotion && ref.current) {
      ref.current.rotation.y = state.clock.getElapsedTime() * 0.18;
    }
  });

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 2.0, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.25, 0.055, 12, 36]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} metalness={0.7} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
        <torusGeometry args={[0.72, 0.04, 10, 28]} />
        <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={0.9} />
      </mesh>
      <pointLight position={[0, -0.45, 0]} color={color} intensity={2.4} distance={18} decay={1.6} />
    </group>
  );
}

function BanquetTable({ position, trimColor }) {
  const chairs = [
    [0, -1.25, 0],
    [0, 1.25, Math.PI],
    [-1.25, 0, Math.PI / 2],
    [1.25, 0, -Math.PI / 2],
  ];

  return (
    <group position={[position[0], 0, position[1]]}>
      {/* Table */}
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.98, 0.98, 0.08, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[1.0, 1.0, 0.05, 24]} />
        <meshStandardMaterial color={trimColor} />
      </mesh>
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.35, 0.74, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} />
      </mesh>
      {/* Gift box & glowing centerpiece */}
      <mesh position={[0.15, 0.92, 0.1]} castShadow>
        <boxGeometry args={[0.28, 0.22, 0.28]} />
        <meshStandardMaterial color={trimColor} />
      </mesh>
      <mesh position={[-0.2, 0.94, -0.1]}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={0.8} />
      </mesh>

      {/* 4 Chairs */}
      {chairs.map(([cx, cz, rotY], idx) => (
        <group key={idx} position={[cx, 0, cz]} rotation={[0, rotY, 0]}>
          <mesh position={[0, 0.44, 0]} castShadow>
            <boxGeometry args={[0.44, 0.07, 0.44]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0, 0.72, -0.19]} castShadow>
            <boxGeometry args={[0.44, 0.52, 0.06]} />
            <meshStandardMaterial color={trimColor} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.04, 0.16, 0.44, 10]} />
            <meshStandardMaterial color="#475569" metalness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function InteractiveDanceFloor({ palette, celebrating, reducedMotion }) {
  const matARef = useRef();
  const matBRef = useRef();

  const tiles = useMemo(() => {
    const arr = [];
    for (let gx = -2; gx <= 2; gx += 1) {
      for (let gz = -2; gz <= 2; gz += 1) {
        arr.push({
          pos: [gx * 1.15, 0, gz * 1.15],
          isA: (gx + gz) % 2 === 0,
        });
      }
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const speed = celebrating ? 5.5 : 2.2;
    if (matARef.current) {
      matARef.current.emissiveIntensity = 0.45 + Math.sin(t * speed) * 0.35;
    }
    if (matBRef.current) {
      matBRef.current.emissiveIntensity = 0.45 + Math.cos(t * speed) * 0.35;
    }
  });

  return (
    <group position={DANCE_FLOOR_POS}>
      <mesh position={[0, -0.01, 0]} receiveShadow>
        <boxGeometry args={[6.1, 0.04, 6.1]} />
        <meshStandardMaterial color="#090d20" metalness={0.6} roughness={0.25} />
      </mesh>
      {tiles.map((t, i) => (
        <mesh key={i} position={[t.pos[0], 0.02, t.pos[2]]} receiveShadow>
          <boxGeometry args={[1.05, 0.02, 1.05]} />
          <meshStandardMaterial
            ref={i === 0 ? matARef : i === 1 ? matBRef : undefined}
            color={t.isA ? palette.tileA : palette.tileB}
            emissive={t.isA ? palette.tileA : palette.tileB}
            emissiveIntensity={0.5}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

function ThemeSpecificHallBackdrop({ themeId, palette, reducedMotion }) {
  if (themeId === 'superhero') {
    return (
      <group>
        {/* Dramatic skyscraper silhouettes beyond panoramic glass walls */}
        {[-12, -7, -2, 4, 9, 13].map((x, i) => (
          <mesh key={i} position={[x, 3.5 + (i % 3), -15.5]}>
            <boxGeometry args={[2.2, 8 + (i % 3) * 2.5, 2.0]} />
            <meshStandardMaterial color="#0f172a" emissive={i % 2 === 0 ? '#ef4444' : '#2563eb'} emissiveIntensity={0.25} />
          </mesh>
        ))}
        {/* Ceiling web-inspired geometric arches */}
        {[-6, 0, 6].map((z, i) => (
          <mesh key={i} position={[0, 8.2, z]}>
            <torusGeometry args={[10.5, 0.07, 8, 32, Math.PI]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>
    );
  }

  if (themeId === 'dream-garden') {
    return (
      <group>
        {/* Indoor pastel floral planter beds */}
        {[-12.5, 12.5].map((x, i) => (
          <group key={i} position={[x, 0, -2]}>
            <mesh position={[0, 0.25, 0]}>
              <boxGeometry args={[1.5, 0.5, 12]} />
              <meshStandardMaterial color="#3b1c54" />
            </mesh>
            {[-4, -2, 0, 2, 4].map((fz, j) => (
              <mesh key={j} position={[0, 0.72, fz]}>
                <dodecahedronGeometry args={[0.32, 0]} />
                <meshStandardMaterial color={j % 2 === 0 ? '#f472b6' : '#c084fc'} emissive="#f472b6" emissiveIntensity={0.45} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    );
  }

  if (themeId === 'fantasy-kingdom') {
    return (
      <group>
        {/* Castle spire towers flanking stage */}
        {[-11.5, 11.5].map((x, i) => (
          <group key={i} position={[x, 0, -9.8]}>
            <mesh position={[0, 3.5, 0]}>
              <cylinderGeometry args={[0.9, 1.05, 7, 16]} />
              <meshStandardMaterial color="#312e81" />
            </mesh>
            <mesh position={[0, 8.0, 0]}>
              <coneGeometry args={[1.2, 2.2, 16]} />
              <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.45} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (themeId === 'galaxy-world') {
    return (
      <group>
        <Stars radius={45} depth={25} count={700} factor={3} saturation={0.5} fade speed={reducedMotion ? 0 : 0.35} />
        <group position={[0, 6.2, -16]}>
          <mesh>
            <sphereGeometry args={[2.4, 24, 24]} />
            <meshStandardMaterial color="#3b82f6" emissive="#1d4ed8" emissiveIntensity={0.45} />
          </mesh>
          <mesh rotation={[Math.PI / 2.6, 0.3, 0]}>
            <ringGeometry args={[3.1, 4.3, 42]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.45} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    );
  }

  if (themeId === 'luxury-celebration') {
    return (
      <group>
        {[-10, -5, 5, 10].map((x, i) => (
          <mesh key={i} position={[x, 4.2, -10.8]}>
            <cylinderGeometry args={[0.32, 0.36, 8.4, 20]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.18} />
          </mesh>
        ))}
      </group>
    );
  }

  // pastel-paradise
  return (
    <group>
      {[-5, 0, 5].map((z, i) => (
        <mesh key={i} position={[0, 7.2, z]}>
          <torusGeometry args={[11, 0.14, 12, 36, Math.PI]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#f9a8d4' : '#6ee7b7'} emissive="#f9a8d4" emissiveIntensity={0.25} />
        </mesh>
      ))}
    </group>
  );
}

export default function HallArchitecture({
  themeId = 'galaxy-world',
  hostName = 'Friend',
  celebrating = false,
  balloonBounceKey = 0,
  reducedMotion = false,
  children,
}) {
  const palette = THEME_PALETTES[themeId] || THEME_PALETTES['galaxy-world'];
  const balloonGroupRef = useRef();
  const bounceVel = useRef(0);

  useEffect(() => {
    if (balloonBounceKey > 0) {
      bounceVel.current = 1;
    }
  }, [balloonBounceKey]);

  useFrame((_, delta) => {
    if (bounceVel.current > 0 && balloonGroupRef.current) {
      bounceVel.current = Math.max(0, bounceVel.current - delta * 1.4);
      balloonGroupRef.current.position.y = Math.sin(bounceVel.current * Math.PI) * 0.85;
    }
  });

  return (
    <group>
      {/* Hall Lighting */}
      <ambientLight intensity={0.7} color={palette.ambient} />
      <hemisphereLight intensity={0.45} color={palette.ambient} groundColor="#050816" />
      <directionalLight
        position={[6, 12, 8]}
        intensity={1.3}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      <pointLight position={[-10, 5, -5]} intensity={1.6} color={palette.spotA} distance={26} />
      <pointLight position={[10, 5, 5]} intensity={1.6} color={palette.spotB} distance={26} />

      {/* Main Hall Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 24]} />
        <meshStandardMaterial color={palette.floor} roughness={0.35} metalness={0.25} />
      </mesh>

      {/* Perimeter Walls (Left, Right, Back open-glass arch framing, Front) */}
      <mesh position={[0, 4.3, -11.6]} receiveShadow>
        <boxGeometry args={[30, 8.6, 0.35]} />
        <meshStandardMaterial color={palette.wall} roughness={0.6} transparent opacity={themeId === 'galaxy-world' || themeId === 'superhero' ? 0.55 : 0.92} />
      </mesh>
      <mesh position={[-14.8, 4.3, 0]} receiveShadow>
        <boxGeometry args={[0.35, 8.6, 23.6]} />
        <meshStandardMaterial color={palette.wall} roughness={0.6} />
      </mesh>
      <mesh position={[14.8, 4.3, 0]} receiveShadow>
        <boxGeometry args={[0.35, 8.6, 23.6]} />
        <meshStandardMaterial color={palette.wall} roughness={0.6} />
      </mesh>
      <mesh position={[0, 4.3, 11.6]} receiveShadow>
        <boxGeometry args={[30, 8.6, 0.35]} />
        <meshStandardMaterial color={palette.wall} roughness={0.6} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 8.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 24]} />
        <meshStandardMaterial color={palette.wall} roughness={0.7} />
      </mesh>

      {/* Glowing Perimeter Trim Beams */}
      <mesh position={[0, 8.45, -11.3]}>
        <boxGeometry args={[29.2, 0.16, 0.16]} />
        <meshStandardMaterial color={palette.trim} emissive={palette.trim} emissiveIntensity={0.85} />
      </mesh>

      {/* 3 Hanging Chandeliers */}
      <Chandelier position={[-6.5, 7.4, -2]} color={palette.chandelier} reducedMotion={reducedMotion} />
      <Chandelier position={[0, 7.5, 0.8]} color={palette.chandelier} reducedMotion={reducedMotion} />
      <Chandelier position={[6.5, 7.4, -2]} color={palette.chandelier} reducedMotion={reducedMotion} />

      {/* Host Birthday Banner */}
      <BirthdayBanner3D hostName={hostName} palette={palette} />

      {/* Central Cake Stage Platform */}
      <group position={CAKE_STAGE_POS}>
        <mesh position={[0, 0.18, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.15, 2.35, 0.36, 36]} />
          <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.55} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.37, 0]}>
          <ringGeometry args={[1.95, 2.15, 42]} />
          <meshBasicMaterial color={palette.trim} />
        </mesh>
        {/* Central Cake & Candles mounted slightly elevated on stage */}
        <group position={[0, 1.18, 0]} scale={1.15}>
          {children}
        </group>
      </group>

      {/* Dance Floor */}
      <InteractiveDanceFloor palette={palette} celebrating={celebrating} reducedMotion={reducedMotion} />

      {/* Banquet Tables & Chairs */}
      {TABLE_POSITIONS.map((pos, idx) => (
        <BanquetTable key={idx} position={pos} trimColor={palette.trim} />
      ))}

      {/* Interactive Wish Board Monument on Left Wall */}
      <group position={[WISH_BOARD_POS[0] + 0.25, 2.2, WISH_BOARD_POS[2]]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[4.2, 2.4, 0.18]} />
          <meshStandardMaterial color="#0f172a" emissive={palette.trim} emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.11]}>
          <planeGeometry args={[3.85, 2.05]} />
          <meshStandardMaterial color="#1e293b" emissive="#22d3ee" emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* Corner Balloon Bouquets */}
      <group ref={balloonGroupRef}>
        {BALLOON_CLUSTER_POSITIONS.map(([bx, , bz], cIdx) => (
          <group key={cIdx} position={[bx, 0, bz]}>
            {[
              [0, 2.2, 0, palette.tileA],
              [0.35, 2.55, 0.2, palette.tileB],
              [-0.32, 2.45, -0.22, '#fbbf24'],
            ].map(([ox, oy, oz, col], bIdx) => (
              <Float key={bIdx} speed={reducedMotion ? 0 : 1.5} floatIntensity={reducedMotion ? 0 : 0.25} position={[ox, oy, oz]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.32, 16, 16]} />
                  <meshStandardMaterial color={col} roughness={0.18} metalness={0.15} />
                </mesh>
              </Float>
            ))}
          </group>
        ))}
      </group>

      {/* Theme-specific 3D backdrop & decor */}
      <ThemeSpecificHallBackdrop themeId={themeId} palette={palette} reducedMotion={reducedMotion} />

      {/* Ambient Hall Particles */}
      {!reducedMotion && (
        <Sparkles
          count={55}
          scale={[24, 6, 18]}
          position={[0, 3.5, 0]}
          size={2.2}
          speed={0.25}
          opacity={0.55}
          color={palette.trim}
        />
      )}
    </group>
  );
}
