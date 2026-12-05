import { calculateExactAge, isLeapYear } from './ageCalculator.js';

export const TIME_ESTIMATE_NOTE =
  'Because only your calendar date of birth is entered, hours, minutes, and seconds lived are estimates calculated starting from 00:00:00 (midnight) at the beginning of your selected birth date.';

export function countLeapDaysExperienced(birthDate, referenceDate = new Date()) {
  const bY = birthDate.getFullYear();
  const bM = birthDate.getMonth() + 1;
  const bD = birthDate.getDate();

  const rY = referenceDate.getFullYear();
  const rM = referenceDate.getMonth() + 1;
  const rD = referenceDate.getDate();

  let count = 0;
  for (let y = bY; y <= rY; y += 1) {
    if (!isLeapYear(y)) continue;
    const afterStart = y > bY || (bM < 2 || (bM === 2 && bD <= 29));
    const beforeEnd = y < rY || (rM > 2 || (rM === 2 && rD >= 29));
    if (afterStart && beforeEnd) count += 1;
  }
  return count;
}

export function calculateTimeStatistics(birthDate, now = new Date()) {
  const exactAge = calculateExactAge(birthDate, now);

  const birthMidnight = new Date(
    birthDate.getFullYear(),
    birthDate.getMonth(),
    birthDate.getDate(),
    0,
    0,
    0,
    0
  );

  const elapsedMs = Math.max(0, now.getTime() - birthMidnight.getTime());
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalWeeks = Math.floor(exactAge.totalDays / 7);
  const leapDaysExperienced = countLeapDaysExperienced(birthDate, now);

  return {
    ...exactAge,
    totalWeeks,
    totalHours,
    totalMinutes,
    totalSeconds,
    leapDaysExperienced,
    asOf: now,
  };
}

export function buildLifeMilestones(birthDate, referenceDate = new Date()) {
  const birthYear = birthDate.getFullYear();
  const exactAge = calculateExactAge(birthDate, referenceDate);
  const currentYear = referenceDate.getFullYear();

  const milestoneDefs = [
    { offset: 0, label: 'Birth Year', detail: 'Day 0 — Your journey began' },
    { offset: 5, label: 'Early Childhood', detail: 'Age 5 milestone' },
    { offset: 13, label: 'Teen Years', detail: 'Age 13 milestone' },
    { offset: 18, label: 'Adulthood', detail: 'Age 18 milestone' },
    { offset: 25, label: 'Quarter Century', detail: 'Age 25 milestone' },
    { offset: 30, label: '30s Chapter', detail: 'Age 30 milestone' },
    { offset: 40, label: '40s Chapter', detail: 'Age 40 milestone' },
    { offset: 50, label: 'Half Century', detail: 'Age 50 milestone' },
    { offset: 65, label: '65+ Wisdom', detail: 'Age 65 milestone' },
    { offset: 80, label: '80 Years', detail: 'Age 80 milestone' },
  ];

  const items = milestoneDefs
    .filter((m) => m.offset === 0 || m.offset <= exactAge.years)
    .map((m) => ({
      year: birthYear + m.offset,
      age: m.offset,
      label: m.label,
      detail: m.detail,
      isCurrent: false,
    }));

  const lastItem = items[items.length - 1];
  if (!lastItem || lastItem.year < currentYear || exactAge.years >= 0) {
    items.push({
      year: currentYear,
      age: exactAge.years,
      label: 'Present Day',
      detail: `${exactAge.years} yrs, ${exactAge.months} mos, ${exactAge.days} days`,
      isCurrent: true,
    });
  }

  return items;
}

export function buildJourneyTimeline(birthDate, referenceDate = new Date()) {
  const birthYear = birthDate.getFullYear();
  const exactAge = calculateExactAge(birthDate, referenceDate);
  const currentYear = referenceDate.getFullYear();
  const currentAge = exactAge.years;

  const nodes = [
    {
      id: 'birth',
      year: birthYear,
      age: 0,
      label: 'Birth',
      detail: 'Your journey begins',
      status: currentAge === 0 ? 'current' : 'past',
      isCurrent: false,
      isFuture: false,
      isIllustrative: false,
    },
  ];

  const lifeStages = [
    {
      id: 'childhood',
      offset: 5,
      label: 'Childhood',
      detailPast: 'Early childhood chapter (Age 5)',
      detailFuture: 'Illustrative childhood milestone (Age 5)',
      isIllustrativeStage: false,
    },
    {
      id: 'school',
      offset: 12,
      label: 'School Years',
      detailPast: 'School & learning years (Age 12)',
      detailFuture: 'Illustrative school-years milestone (Age 12)',
      isIllustrativeStage: false,
    },
    {
      id: 'graduation',
      offset: 18,
      label: 'Graduation',
      detailPast: 'Typical school graduation age (Age 18, illustrative)',
      detailFuture: 'Illustrative graduation milestone (Age 18)',
      isIllustrativeStage: true,
    },
  ];

  for (const stage of lifeStages) {
    const stageYear = birthYear + stage.offset;
    const isFutureStage = stageYear > currentYear || (stageYear === currentYear && currentAge < stage.offset);
    if (!isFutureStage) {
      nodes.push({
        id: stage.id,
        year: stageYear,
        age: stage.offset,
        label: stage.label,
        detail: stage.detailPast,
        status: 'past',
        isCurrent: false,
        isFuture: false,
        isIllustrative: stage.isIllustrativeStage,
      });
    }
  }

  nodes.push({
    id: 'current',
    year: currentYear,
    age: currentAge,
    label: 'Current Age',
    detail: `${exactAge.years} yrs, ${exactAge.months} mos, ${exactAge.days} days`,
    status: 'current',
    isCurrent: true,
    isFuture: false,
    isIllustrative: false,
  });

  // Add upcoming stages not yet reached + illustrative future decade milestones (up to 3 future nodes)
  const futureStages = lifeStages
    .filter((stage) => {
      const stageYear = birthYear + stage.offset;
      return stageYear > currentYear || (stageYear === currentYear && currentAge < stage.offset);
    })
    .map((stage) => ({
      id: stage.id,
      year: birthYear + stage.offset,
      age: stage.offset,
      label: stage.label,
      detail: stage.detailFuture,
      status: 'future',
      isCurrent: false,
      isFuture: true,
      isIllustrative: true,
    }));

  const futureMilestoneAges = [25, 30, 40, 50, 65, 80, 90, 100];
  const futureDecades = futureMilestoneAges
    .filter((ageTarget) => ageTarget > currentAge)
    .slice(0, 2)
    .map((ageTarget) => ({
      id: `future-${ageTarget}`,
      year: birthYear + ageTarget,
      age: ageTarget,
      label: `Age ${ageTarget}`,
      detail: `Illustrative future milestone (${birthYear + ageTarget})`,
      status: 'future',
      isCurrent: false,
      isFuture: true,
      isIllustrative: true,
    }));

  const upcomingNodes = [...futureStages, ...futureDecades].slice(0, 3);
  return [...nodes, ...upcomingNodes];
}

export function buildRouteCheckpoints(birthDate, referenceDate = new Date()) {
  const birthYear = birthDate.getFullYear();
  const exactAge = calculateExactAge(birthDate, referenceDate);
  const age = exactAge.years;

  const birthFormatted = birthDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const checkpoints = [
    {
      id: 'birth',
      number: 1,
      title: 'Birth',
      ageRange: 'Origin (Day 0)',
      yearsCovered: `${birthYear}`,
      description: `Born on ${birthFormatted} — the starting point of your life route.`,
      visualType: 'origin',
      status: age === 0 && exactAge.totalDays === 0 ? 'current' : 'past',
      isFutureMilestone: false,
      routeT: 0.16,
    },
    {
      id: 'childhood',
      number: 2,
      title: 'Childhood',
      ageRange: '0–12 years',
      yearsCovered: `${birthYear}–${birthYear + 12}`,
      description: 'Illustrative early childhood years of discovery, play, and foundational growth.',
      visualType: 'playful',
      status: age > 12 ? 'past' : 'current',
      isFutureMilestone: false,
      routeT: 0.29,
    },
    {
      id: 'teenage',
      number: 3,
      title: 'Teenage Years',
      ageRange: '13–19 years',
      yearsCovered: `${birthYear + 13}–${birthYear + 19}`,
      description: 'Illustrative adolescent chapter of learning, identity, and new horizons.',
      visualType: 'portal',
      status: age > 19 ? 'past' : age >= 13 ? 'current' : 'future',
      isFutureMilestone: age < 13,
      routeT: 0.42,
    },
    {
      id: 'adulthood',
      number: 4,
      title: 'Adulthood',
      ageRange: '20–59 years',
      yearsCovered: `${birthYear + 20}–${birthYear + 59}`,
      description: 'Illustrative expansive adult decades spanning work, community, and milestones.',
      visualType: 'gateway',
      status: age > 59 ? 'past' : age >= 20 ? 'current' : 'future',
      isFutureMilestone: age < 20,
      routeT: 0.56,
    },
    {
      id: 'later-life',
      number: 5,
      title: 'Later Life',
      ageRange: '60+ years',
      yearsCovered: `${birthYear + 60} onwards`,
      description: 'Illustrative later-life chapter of wisdom, reflection, and enduring legacy.',
      visualType: 'sanctuary',
      status: age >= 60 ? 'current' : 'future',
      isFutureMilestone: age < 60,
      routeT: 0.69,
    },
  ];

  let youAreHereT = 0.16;
  if (age <= 12) {
    youAreHereT = 0.16 + (age / 12) * 0.13;
  } else if (age <= 19) {
    youAreHereT = 0.29 + ((age - 12) / 7) * 0.13;
  } else if (age <= 59) {
    youAreHereT = 0.42 + ((age - 19) / 40) * 0.14;
  } else {
    youAreHereT = 0.56 + Math.min(1, (age - 59) / 25) * 0.13;
  }

  return {
    checkpoints,
    youAreHereT,
    exactAge,
  };
}
