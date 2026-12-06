import assert from 'node:assert/strict';
import {
  calculateExactAge,
  getDaysInMonth,
  isLeapYear,
  validateBirthInput,
} from '../src/utils/ageCalculator.js';
import { calculateBirthdayCountdown } from '../src/utils/birthdayCountdown.js';
import { detectGeneration } from '../src/utils/generationDetector.js';
import {
  buildJourneyTimeline,
  buildLifeMilestones,
  buildRouteCheckpoints,
  calculateTimeStatistics,
} from '../src/utils/timeStatistics.js';
import {
  findNearestInteractable,
  resolvePlayerCollision,
} from '../src/components/hall/hallLayout.js';

const refNow = new Date(2026, 11, 5, 13, 0, 0, 0); // 2026-12-05 13:00:00 local

// 1. Leap year and days-in-month checks
assert.equal(isLeapYear(2000), true);
assert.equal(isLeapYear(1900), false);
assert.equal(isLeapYear(2024), true);
assert.equal(isLeapYear(2026), false);
assert.equal(getDaysInMonth(2000, 2), 29);
assert.equal(getDaysInMonth(2026, 2), 28);
assert.equal(getDaysInMonth(2026, 4), 30);

// 2. Invalid & future date validation
assert.equal(validateBirthInput({ year: '', month: 8, day: 15 }, refNow).valid, false);
assert.equal(validateBirthInput({ year: 1899, month: 1, day: 1 }, refNow).valid, false);
assert.equal(validateBirthInput({ year: 2026, month: 2, day: 29 }, refNow).valid, false);
assert.equal(validateBirthInput({ year: 2026, month: 4, day: 31 }, refNow).valid, false);
assert.equal(validateBirthInput({ year: 2026, month: 12, day: 6 }, refNow).valid, false);
assert.equal(validateBirthInput({ year: 2027, month: 1, day: 1 }, refNow).valid, false);

// Silent Generation (1945 and earlier)
assert.equal(detectGeneration(1940).name, 'Silent Generation');

// 3. Test 15 August 2005
const dobAug2005 = validateBirthInput({ year: 2005, month: 8, day: 15 }, refNow);
assert.equal(dobAug2005.valid, true);
const ageAug2005 = calculateExactAge(dobAug2005.birthDate, refNow);
assert.deepEqual(
  { years: ageAug2005.years, months: ageAug2005.months, days: ageAug2005.days },
  { years: 21, months: 3, days: 20 }
);
assert.equal(detectGeneration(dobAug2005.birthDate).name, 'Generation Z');

// 4. Test 1 January 1945
const dob1945 = validateBirthInput({ year: 1945, month: 1, day: 1 }, refNow);
assert.equal(dob1945.valid, true);
const age1945 = calculateExactAge(dob1945.birthDate, refNow);
assert.deepEqual(
  { years: age1945.years, months: age1945.months, days: age1945.days },
  { years: 81, months: 11, days: 4 }
);
assert.equal(
  detectGeneration(dob1945.birthDate).name,
  '1945 – Traditionalist / Silent Generation boundary'
);

// 5. Test 29 February 2000 (Leap Day)
const dobLeap2000 = validateBirthInput({ year: 2000, month: 2, day: 29 }, refNow);
assert.equal(dobLeap2000.valid, true);
const ageLeap2000 = calculateExactAge(dobLeap2000.birthDate, refNow);
assert.deepEqual(
  { years: ageLeap2000.years, months: ageLeap2000.months, days: ageLeap2000.days },
  { years: 26, months: 9, days: 6 }
);
const cdLeapNonLeap = calculateBirthdayCountdown(dobLeap2000.birthDate, refNow);
assert.equal(cdLeapNonLeap.isLeapDayBirth, true);
assert.equal(cdLeapNonLeap.nextBirthdayDate.getFullYear(), 2027);
assert.equal(cdLeapNonLeap.nextBirthdayDate.getMonth(), 1); // Feb
assert.equal(cdLeapNonLeap.nextBirthdayDate.getDate(), 28); // Feb 28 in non-leap 2027
const cdOnFeb28 = calculateBirthdayCountdown(
  dobLeap2000.birthDate,
  new Date(2026, 1, 28, 9, 0, 0, 0)
);
assert.equal(cdOnFeb28.isBirthdayToday, true);
assert.equal(detectGeneration(dobLeap2000.birthDate).name, 'Generation Z');

// 6. Test 31 December 1999
const dob1999 = validateBirthInput({ year: 1999, month: 12, day: 31 }, refNow);
assert.equal(dob1999.valid, true);
const age1999 = calculateExactAge(dob1999.birthDate, refNow);
assert.deepEqual(
  { years: age1999.years, months: age1999.months, days: age1999.days },
  { years: 26, months: 11, days: 5 }
);
const cd1999 = calculateBirthdayCountdown(dob1999.birthDate, refNow);
assert.equal(cd1999.days, 25);
assert.equal(cd1999.hours, 11);
assert.equal(cd1999.turningAge, 27);

// 7. Test 1 January 2025
const dob2025 = validateBirthInput({ year: 2025, month: 1, day: 1 }, refNow);
assert.equal(dob2025.valid, true);
const age2025 = calculateExactAge(dob2025.birthDate, refNow);
assert.deepEqual(
  { years: age2025.years, months: age2025.months, days: age2025.days },
  { years: 1, months: 11, days: 4 }
);
assert.equal(detectGeneration(dob2025.birthDate).name, 'Generation Beta');

// 8. Test Today's date (2026-12-05)
const dobToday = validateBirthInput({ year: 2026, month: 12, day: 5 }, refNow);
assert.equal(dobToday.valid, true);
const ageToday = calculateExactAge(dobToday.birthDate, refNow);
assert.deepEqual(
  { years: ageToday.years, months: ageToday.months, days: ageToday.days, totalDays: ageToday.totalDays },
  { years: 0, months: 0, days: 0, totalDays: 0 }
);
const statsToday = calculateTimeStatistics(dobToday.birthDate, refNow);
assert.equal(statsToday.totalHours, 13);
assert.equal(statsToday.totalMinutes, 13 * 60);
assert.equal(statsToday.totalSeconds, 13 * 3600);
const cdToday = calculateBirthdayCountdown(dobToday.birthDate, refNow);
assert.equal(cdToday.isBirthdayToday, true);
assert.equal(cdToday.turningAge, 0);

// 9. All generation boundaries
assert.equal(detectGeneration(1946).name, 'Baby Boomers');
assert.equal(detectGeneration(1964).name, 'Baby Boomers');
assert.equal(detectGeneration(1965).name, 'Generation X');
assert.equal(detectGeneration(1980).name, 'Generation X');
assert.equal(detectGeneration(1981).name, 'Millennials (Generation Y)');
assert.equal(detectGeneration(1996).name, 'Millennials (Generation Y)');
assert.equal(detectGeneration(1997).name, 'Generation Z');
assert.equal(detectGeneration(2012).name, 'Generation Z');
assert.equal(detectGeneration(2013).name, 'Generation Alpha');
assert.equal(detectGeneration(2024).name, 'Generation Alpha');
assert.equal(detectGeneration(2025).name, 'Generation Beta');

// 10. Milestones & Journey Timeline checks
const milestones = buildLifeMilestones(dob1945.birthDate, refNow);
assert.equal(milestones[0].year, 1945);
assert.equal(milestones[milestones.length - 1].isCurrent, true);

const journey2005 = buildJourneyTimeline(dobAug2005.birthDate, refNow);
assert.equal(journey2005[0].label, 'Birth');
assert.equal(journey2005.some((n) => n.label === 'Childhood' && !n.isFuture), true);
assert.equal(journey2005.some((n) => n.label === 'School Years' && !n.isFuture), true);
assert.equal(journey2005.some((n) => n.label === 'Graduation' && n.isIllustrative), true);
assert.equal(journey2005.some((n) => n.label === 'Current Age' && n.isCurrent), true);
assert.equal(journey2005.some((n) => n.isFuture && n.isIllustrative), true);

const journey2025 = buildJourneyTimeline(dob2025.birthDate, refNow);
assert.equal(journey2025.some((n) => n.label === 'Childhood' && n.isFuture && n.isIllustrative), true);
assert.equal(journey2025.some((n) => n.label === 'Current Age' && n.isCurrent), true);

// 11. 5 Route Checkpoints & YOU ARE HERE positioning
const route2005 = buildRouteCheckpoints(dobAug2005.birthDate, refNow);
assert.equal(route2005.checkpoints.length, 5);
assert.deepEqual(
  route2005.checkpoints.map((c) => c.title),
  ['Birth', 'Childhood', 'Teenage Years', 'Adulthood', 'Later Life']
);
assert.equal(route2005.checkpoints[1].yearsCovered, '2005–2017');
assert.equal(route2005.checkpoints[2].yearsCovered, '2018–2024');
assert.equal(route2005.checkpoints[3].yearsCovered, '2025–2064');
assert.equal(route2005.checkpoints[3].status, 'current');
assert.equal(route2005.checkpoints[4].yearsCovered, '2065 onwards');
assert.equal(route2005.checkpoints[4].isFutureMilestone, true);
assert.equal(route2005.youAreHereT >= 0.42 && route2005.youAreHereT <= 0.56, true);

const route1945 = buildRouteCheckpoints(dob1945.birthDate, refNow);
assert.equal(route1945.checkpoints[4].status, 'current');
assert.equal(route1945.checkpoints[4].isFutureMilestone, false);

// 12. 3D Birthday Hall collision & interactables
const [cx, cz] = resolvePlayerCollision(0, -2.5, 0.45); // Center of cake stage
assert.equal(Math.hypot(cx - 0, cz - -2.5) >= 2.75, true);
const [wx, wz] = resolvePlayerCollision(50, -50, 0.45); // Outside walls
assert.equal(wx <= 13.6 && wz >= -10.4, true);
assert.equal(findNearestInteractable(0, 0.2)?.id, 'cake');
assert.equal(findNearestInteractable(0, 3.4)?.id, 'dance-floor');

console.log('ALL GENFINDER 3D CALCULATION TESTS PASSED');
