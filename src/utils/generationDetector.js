export const GENERATION_SOURCE_NOTE =
  'Generation birth-year boundaries are approximate and can vary slightly depending on the demographic research source (e.g., Pew Research Center, McCrindle, or national census bureaus).';

export const GENERATION_TREND_DISCLAIMER =
  'Generational descriptions reflect broad historical, technological, and cultural trends rather than fixed traits about every individual.';

export const GENERATIONS = [
  {
    id: 'silent_generation',
    name: 'Silent Generation',
    shortName: 'Silent Gen',
    rangeLabel: '1945 and earlier (approx. 1928–1945)',
    startYear: 1900,
    endYear: 1944,
    accentHex: '#475569',
    secondaryHex: '#94A3B8',
    description:
      'Growing up during the Great Depression and World War II, the Silent Generation shaped postwar civic life, industry, and cultural foundations.',
    characteristics: [
      'Often associated in demographic studies with resilience, civic responsibility, and steady craftsmanship.',
      'Experienced profound technological evolution from early radio to modern global networks.',
      'Broadly valued community bonds, institutional reliability, and practical resourcefulness.',
    ],
    eraHighlights: ['Golden Age of Radio', 'Postwar Reconstruction', 'Early Television'],
  },
  {
    id: 'silent_boundary_1945',
    name: '1945 – Traditionalist / Silent Generation boundary',
    shortName: '1945 Boundary',
    rangeLabel: '1945 (1928–1945 cohort boundary)',
    startYear: 1945,
    endYear: 1945,
    accentHex: '#334155',
    secondaryHex: '#64748B',
    description:
      'Born at the closing boundary of the Silent Generation (1928–1945) right as World War II ended and the postwar era began.',
    characteristics: [
      'Frequently grew up alongside postwar reconstruction, expanding radio/television media, and evolving social institutions.',
      'Often bridges the civic-minded traditions of the Silent Generation with the cultural shifts of early Baby Boomers.',
      'Experienced major transitions from analog record-keeping to modern digital communication over their lifetime.',
    ],
    eraHighlights: ['End of WWII (1945)', 'Postwar Economic Expansion', 'Broadcast Television Era'],
  },
  {
    id: 'baby_boomers',
    name: 'Baby Boomers',
    shortName: 'Baby Boomers',
    rangeLabel: '1946–1964',
    startYear: 1946,
    endYear: 1964,
    accentHex: '#1E3A8A',
    secondaryHex: '#3B82F6',
    description:
      'Born during the postwar population surge, Baby Boomers came of age amid rapid economic growth, expanding higher education, and transformative cultural milestones.',
    characteristics: [
      'Often associated with long-term career building, civic participation, and adapting through multiple waves of workplace technology.',
      'Witnessed the transition from vinyl records and landline telephones to personal computers and smartphones.',
      'Played a central role in shaping modern media, consumer culture, and suburban communities.',
    ],
    eraHighlights: ['Space Race & Apollo 11', 'Color Television', 'Early Microprocessors'],
  },
  {
    id: 'gen_x',
    name: 'Generation X',
    shortName: 'Gen X',
    rangeLabel: '1965–1980',
    startYear: 1965,
    endYear: 1980,
    accentHex: '#1D4ED8',
    secondaryHex: '#60A5FA',
    description:
      'Bridging the analog childhood and the digital workplace, Generation X grew up during the rise of home computing, cable TV, and shifting family dynamics.',
    characteristics: [
      'Often characterized in demographic studies by independence, adaptability, and pragmatic problem-solving.',
      'Experienced both cassette tapes and dial-up modems before helping build early internet-era industries.',
      'Frequently balances traditional face-to-face communication with modern digital workflows.',
    ],
    eraHighlights: ['Home PCs & Video Consoles', 'MTV & Cable Era', 'Dawn of the Web'],
  },
  {
    id: 'millennials',
    name: 'Millennials (Generation Y)',
    shortName: 'Millennials',
    rangeLabel: '1981–1996',
    startYear: 1981,
    endYear: 1996,
    accentHex: '#2563EB',
    secondaryHex: '#93C5FD',
    description:
      'Coming of age alongside broadband internet, smartphones, and globalized digital networks, Millennials helped normalize cloud collaboration and online culture.',
    characteristics: [
      'Broadly comfortable navigating digital ecosystems, remote work, and online learning.',
      'Often associated in surveys with valuing continuous learning, flexibility, and experience-driven goals.',
      'Entered adulthood amid rapid technological acceleration and shifting economic landscapes.',
    ],
    eraHighlights: ['Broadband & Search Engines', 'Social Media Emergence', 'Smartphone Revolution'],
  },
  {
    id: 'gen_z',
    name: 'Generation Z',
    shortName: 'Gen Z',
    rangeLabel: '1997–2012',
    startYear: 1997,
    endYear: 2012,
    accentHex: '#0284C7',
    secondaryHex: '#7DD3FC',
    description:
      'The first cohort to grow up with mobile internet and social platforms from childhood, shaping fast-paced digital communication and creator culture.',
    characteristics: [
      'Commonly described as mobile-first communicators fluent in visual, collaborative, and real-time digital spaces.',
      'Often engaged with global issues, digital entrepreneurship, and flexible hybrid education or work.',
      'Came of age alongside streaming media, cloud apps, and the mainstream arrival of generative AI.',
    ],
    eraHighlights: ['4G/5G Mobile Internet', 'Creator & Video Platforms', 'Generative AI Adoption'],
  },
  {
    id: 'gen_alpha',
    name: 'Generation Alpha',
    shortName: 'Gen Alpha',
    rangeLabel: '2013–2024',
    startYear: 2013,
    endYear: 2024,
    accentHex: '#0EA5E9',
    secondaryHex: '#BAE6FD',
    description:
      'Born entirely in the 21st century, Generation Alpha is growing up surrounded by touchscreens, voice assistants, and interactive digital classrooms.',
    characteristics: [
      'Early familiarity with intuitive interfaces, smart home devices, and personalized educational media.',
      'Experiencing a world where digital collaboration and AI-assisted tools are part of everyday learning.',
      'Shaped by global connectivity and rapidly evolving visual and interactive technologies.',
    ],
    eraHighlights: ['Touchscreens & Tablets', 'Voice AI Assistants', 'Interactive Digital Learning'],
  },
  {
    id: 'gen_beta',
    name: 'Generation Beta',
    shortName: 'Gen Beta',
    rangeLabel: '2025 onwards',
    startYear: 2025,
    endYear: null,
    accentHex: '#3B82F6',
    secondaryHex: '#DBEAFE',
    description:
      'The newest emerging cohort, born into an era where artificial intelligence, sustainable innovation, and ambient computing are woven into daily life.',
    characteristics: [
      'Expected to grow up with intelligent adaptive systems, connected environments, and next-generation digital media.',
      'Will experience long-term transitions in clean energy, healthcare technology, and global demographics.',
      'Cultural patterns and defining milestones are still unfolding as this generation begins its journey.',
    ],
    eraHighlights: ['Ambient AI Systems', 'Clean Energy Transition', 'Spatial & Connected Computing'],
  },
];

export function detectGeneration(birthDateOrYear) {
  const birthYear =
    birthDateOrYear instanceof Date ? birthDateOrYear.getFullYear() : Number(birthDateOrYear);

  if (!Number.isInteger(birthYear) || birthYear < 1900) {
    throw new Error('Generation detection supports birth years from 1900 onwards.');
  }

  if (birthYear === 1945) {
    return GENERATIONS.find((g) => g.id === 'silent_boundary_1945');
  }

  if (birthYear < 1945) {
    return GENERATIONS[0];
  }

  const matched = GENERATIONS.find((gen) => {
    if (gen.id === 'silent_boundary_1945') return false;
    if (gen.endYear === null) return birthYear >= gen.startYear;
    return birthYear >= gen.startYear && birthYear <= gen.endYear;
  });

  if (!matched) {
    throw new Error(`Unable to classify birth year: ${birthYear}`);
  }

  return matched;
}
