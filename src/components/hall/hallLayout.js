export const HALL_BOUNDS = {
  minX: -13.6,
  maxX: 13.6,
  minZ: -10.4,
  maxZ: 10.4,
};

export const CAKE_STAGE_POS = [0, 0, -2.5];
export const DANCE_FLOOR_POS = [0, 0.02, 3.4];
export const WISH_BOARD_POS = [-13.6, 0, 0];

export const TABLE_POSITIONS = [
  [-7.8, -5.6],
  [7.8, -5.6],
  [-7.8, 4.8],
  [7.8, 4.8],
];

export const BALLOON_CLUSTER_POSITIONS = [
  [-11.8, 0, -9.2],
  [11.8, 0, -9.2],
  [-11.8, 0, 9.2],
  [11.8, 0, 9.2],
];

const CIRCULAR_OBSTACLES = [
  { x: CAKE_STAGE_POS[0], z: CAKE_STAGE_POS[2], radius: 2.35 },
  ...TABLE_POSITIONS.map(([x, z]) => ({ x, z, radius: 1.72 })),
];

/**
 * Clamp player within hall walls and resolve collisions smoothly against cake stage and tables.
 */
export function resolvePlayerCollision(targetX, targetZ, playerRadius = 0.45) {
  let x = Math.max(HALL_BOUNDS.minX, Math.min(HALL_BOUNDS.maxX, targetX));
  let z = Math.max(HALL_BOUNDS.minZ, Math.min(HALL_BOUNDS.maxZ, targetZ));

  for (const obs of CIRCULAR_OBSTACLES) {
    const dx = x - obs.x;
    const dz = z - obs.z;
    const dist = Math.hypot(dx, dz);
    const minDist = obs.radius + playerRadius;
    if (dist < minDist) {
      if (dist < 0.0001) {
        z = obs.z + minDist;
      } else {
        const push = minDist / dist;
        x = obs.x + dx * push;
        z = obs.z + dz * push;
      }
    }
  }

  x = Math.max(HALL_BOUNDS.minX, Math.min(HALL_BOUNDS.maxX, x));
  z = Math.max(HALL_BOUNDS.minZ, Math.min(HALL_BOUNDS.maxZ, z));
  return [x, z];
}

export function findNearestInteractable(x, z) {
  const zones = [
    {
      id: 'cake',
      label: 'Birthday Cake Stage',
      prompt: 'Interact with Birthday Cake (Celebrate / Candles / Cut)',
      pos: [CAKE_STAGE_POS[0], CAKE_STAGE_POS[2]],
      maxDist: 4.1,
    },
    {
      id: 'dance-floor',
      label: 'Dance Floor',
      prompt: 'Dance on the Illuminated Floor',
      pos: [DANCE_FLOOR_POS[0], DANCE_FLOOR_POS[2]],
      maxDist: 3.8,
    },
    {
      id: 'wish-board',
      label: 'Birthday Wish Wall',
      prompt: 'Open Digital Wish Wall',
      pos: [WISH_BOARD_POS[0] + 1.2, WISH_BOARD_POS[2]],
      maxDist: 3.4,
    },
  ];

  BALLOON_CLUSTER_POSITIONS.forEach(([bx, , bz], idx) => {
    zones.push({
      id: `balloons-${idx}`,
      label: 'Party Balloons',
      prompt: 'Pop / Bounce Balloons',
      pos: [bx, bz],
      maxDist: 2.9,
    });
  });

  let closest = null;
  let bestDist = Infinity;
  for (const zone of zones) {
    const d = Math.hypot(x - zone.pos[0], z - zone.pos[1]);
    if (d <= zone.maxDist && d < bestDist) {
      bestDist = d;
      closest = zone;
    }
  }
  return closest;
}

export const AVATAR_PALETTES = [
  { skin: '#f3c6a5', hair: '#1e293b', top: '#2563eb', bottom: '#0f172a', shoes: '#f8fafc' },
  { skin: '#d99b72', hair: '#451a03', top: '#ec4899', bottom: '#312e81', shoes: '#f8fafc' },
  { skin: '#8d5524', hair: '#09090b', top: '#8b5cf6', bottom: '#1e293b', shoes: '#e2e8f0' },
  { skin: '#fbd3b6', hair: '#b45309', top: '#06b6d4', bottom: '#1e293b', shoes: '#ffffff' },
  { skin: '#c68642', hair: '#18181b', top: '#f59e0b', bottom: '#0f172a', shoes: '#f8fafc' },
];

/**
 * AI companion characters used ONLY when no remote multiplayer guests are connected (Demo Mode).
 */
export const DEMO_COMPANIONS = [
  {
    id: 'demo-maya',
    name: 'Maya (Demo Guest)',
    position: [-2.4, 0, 2.8],
    rotationY: 0.65,
    defaultAnim: 'Dancing',
    palette: AVATAR_PALETTES[1],
  },
  {
    id: 'demo-liam',
    name: 'Liam (Demo Guest)',
    position: [2.5, 0, 3.6],
    rotationY: -0.7,
    defaultAnim: 'Dancing',
    palette: AVATAR_PALETTES[2],
  },
  {
    id: 'demo-sofia',
    name: 'Sofia (Demo Guest)',
    position: [-3.4, 0, -2.0],
    rotationY: 1.3,
    defaultAnim: 'Clapping',
    palette: AVATAR_PALETTES[3],
  },
  {
    id: 'demo-noah',
    name: 'Noah (Demo Guest)',
    position: [3.6, 0, -1.7],
    rotationY: -1.35,
    defaultAnim: 'Cheering',
    palette: AVATAR_PALETTES[4],
  },
];
