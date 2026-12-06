export const BIRTHDAY_THEMES = [
  {
    id: 'superhero',
    name: 'Superhero Universe',
    tagline: 'Dramatic skyline, heroic red & blue spotlights, and web-inspired arches',
    description:
      'Celebrate atop a dramatic twilight metropolis with glowing red and crimson-blue beacons, web-inspired geometric arcs, and energetic city particles.',
    badge: 'Heroic Skyline',
    primaryHex: '#ef4444',
    secondaryHex: '#3b82f6',
    accentHex: '#38bdf8',
    bgGradient: 'linear-gradient(145deg, #090d24 0%, #17153b 52%, #290e24 100%)',
    defaultCake: {
      design: 'classic-tier',
      cakeColor: '#1e3a8a',
      ribbonColor: '#ef4444',
      decorationColor: '#38bdf8',
      candleCount: 7,
    },
  },
  {
    id: 'dream-garden',
    name: 'Dream Garden',
    tagline: 'Pastel floral meadows, fluttering butterflies, and glowing fairy lights',
    description:
      'Step into a tranquil botanical sanctuary filled with stylized 3D blossoms, fluttering butterflies, warm fairy-light garlands, and floating petals.',
    badge: 'Floral & Dreamy',
    primaryHex: '#f472b6',
    secondaryHex: '#fbcfe8',
    accentHex: '#a78bfa',
    bgGradient: 'linear-gradient(145deg, #1b1035 0%, #361945 55%, #1d2642 100%)',
    defaultCake: {
      design: 'classic-tier',
      cakeColor: '#fdf2f8',
      ribbonColor: '#ec4899',
      decorationColor: '#c084fc',
      candleCount: 6,
    },
  },
  {
    id: 'fantasy-kingdom',
    name: 'Fantasy Kingdom',
    tagline: 'Enchanted castle spires, floating islands, and starlit magic',
    description:
      'A storybook sky kingdom with an illuminated crystal castle, levitating sky islands, orbiting golden stars, and iridescent aurora lighting.',
    badge: 'Enchanted Realm',
    primaryHex: '#a855f7',
    secondaryHex: '#fbbf24',
    accentHex: '#38bdf8',
    bgGradient: 'linear-gradient(145deg, #0d0a2b 0%, #24124d 55%, #15214a 100%)',
    defaultCake: {
      design: 'royal-crown',
      cakeColor: '#ede9fe',
      ribbonColor: '#7c3aed',
      decorationColor: '#fbbf24',
      candleCount: 7,
    },
  },
  {
    id: 'galaxy-world',
    name: 'Galaxy World',
    tagline: 'Ringed planets, cosmic nebulae, and glowing starlight',
    description:
      'Orbit among ringed gas planets, luminous moons, stardust particles, and a cosmic-themed birthday centerpiece suspended in deep space.',
    badge: 'Cosmic Explorer',
    primaryHex: '#22d3ee',
    secondaryHex: '#8b5cf6',
    accentHex: '#60a5fa',
    bgGradient: 'linear-gradient(145deg, #040714 0%, #091130 52%, #190e3a 100%)',
    defaultCake: {
      design: 'cosmic-orbit',
      cakeColor: '#f8fafc',
      ribbonColor: '#0284c7',
      decorationColor: '#22d3ee',
      candleCount: 7,
    },
  },
  {
    id: 'luxury-celebration',
    name: 'Luxury Celebration',
    tagline: 'Obsidian black & champagne gold with warm gala spotlights',
    description:
      'An opulent black-and-gold gala pavilion featuring brushed metallic columns, floating golden chandeliers, and shimmering champagne light.',
    badge: 'Black & Gold',
    primaryHex: '#f59e0b',
    secondaryHex: '#fde68a',
    accentHex: '#d97706',
    bgGradient: 'linear-gradient(145deg, #09090b 0%, #1c1917 55%, #271e0b 100%)',
    defaultCake: {
      design: 'royal-crown',
      cakeColor: '#18181b',
      ribbonColor: '#f59e0b',
      decorationColor: '#fde68a',
      candleCount: 5,
    },
  },
  {
    id: 'pastel-paradise',
    name: 'Pastel Paradise',
    tagline: 'Cozy floating balloons, soft pastel hues, and sunny garden charm',
    description:
      'A cheerful pastel sky island adorned with floating balloon bouquets, cozy picnic bunting, blossoms, and warm golden-hour ambiance.',
    badge: 'Cozy & Playful',
    primaryHex: '#38bdf8',
    secondaryHex: '#f9a8d4',
    accentHex: '#6ee7b7',
    bgGradient: 'linear-gradient(145deg, #171e3f 0%, #2a2452 50%, #1d354f 100%)',
    defaultCake: {
      design: 'modern-minimal',
      cakeColor: '#fff1f2',
      ribbonColor: '#38bdf8',
      decorationColor: '#6ee7b7',
      candleCount: 6,
    },
  },
];

export const CAKE_DESIGNS = [
  { id: 'classic-tier', label: 'Classic 3-Tier' },
  { id: 'royal-crown', label: 'Royal Crown Tier' },
  { id: 'cosmic-orbit', label: 'Cosmic Orbit Ring' },
  { id: 'modern-minimal', label: 'Modern Sculpted' },
];

export const CAKE_COLOR_PRESETS = [
  { label: 'Ivory Cream', value: '#f8fafc' },
  { label: 'Midnight Navy', value: '#1e3a8a' },
  { label: 'Blush Rose', value: '#fdf2f8' },
  { label: 'Obsidian Noir', value: '#18181b' },
  { label: 'Lavender Mist', value: '#ede9fe' },
  { label: 'Mint Sorbet', value: '#ecfdf5' },
];

export const ACCENT_COLOR_PRESETS = [
  { label: 'Electric Cyan', value: '#22d3ee' },
  { label: 'Hero Crimson', value: '#ef4444' },
  { label: 'Champagne Gold', value: '#f59e0b' },
  { label: 'Royal Violet', value: '#8b5cf6' },
  { label: 'Petal Pink', value: '#ec4899' },
  { label: 'Sky Blue', value: '#3b82f6' },
];

export function getThemeById(themeId) {
  return BIRTHDAY_THEMES.find((t) => t.id === themeId) || BIRTHDAY_THEMES[3]; // Default Galaxy World
}
