import { isLeapYear } from './ageCalculator.js';

export function resolveBirthdayInYear(birthMonth, birthDay, targetYear) {
  if (birthMonth === 2 && birthDay === 29 && !isLeapYear(targetYear)) {
    return new Date(targetYear, 1, 28, 0, 0, 0, 0);
  }
  return new Date(targetYear, birthMonth - 1, birthDay, 0, 0, 0, 0);
}

export function findNextTrueLeapBirthday(referenceDate) {
  let year = referenceDate.getFullYear();
  const todayMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    0,
    0,
    0,
    0
  );

  while (true) {
    if (isLeapYear(year)) {
      const candidate = new Date(year, 1, 29, 0, 0, 0, 0);
      if (candidate.getTime() >= todayMidnight.getTime()) {
        return candidate;
      }
    }
    year += 1;
  }
}

export function calculateBirthdayCountdown(birthDate, now = new Date()) {
  const birthYear = birthDate.getFullYear();
  const birthMonth = birthDate.getMonth() + 1;
  const birthDay = birthDate.getDate();

  const currentYear = now.getFullYear();
  const todayMidnight = new Date(currentYear, now.getMonth(), now.getDate(), 0, 0, 0, 0);

  const isLeapDayBirth = birthMonth === 2 && birthDay === 29;
  const thisYearBirthday = resolveBirthdayInYear(birthMonth, birthDay, currentYear);

  let observanceNote = '';
  let nextTrueLeapBirthday = null;
  if (isLeapDayBirth) {
    nextTrueLeapBirthday = findNextTrueLeapBirthday(now);
    if (isLeapYear(currentYear)) {
      observanceNote =
        'February 29 Leap Day birthday: This year is a leap year, so your birthday is observed on February 29.';
    } else {
      observanceNote = `February 29 Leap Day birthday: In non-leap years like ${currentYear}, your countdown uses February 28 as the annual observance date (next Feb 29: ${nextTrueLeapBirthday.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}).`;
    }
  }

  if (todayMidnight.getTime() === thisYearBirthday.getTime()) {
    const followingYearBirthday = resolveBirthdayInYear(birthMonth, birthDay, currentYear + 1);
    return {
      isBirthdayToday: true,
      isLeapDayBirth,
      nextBirthdayDate: thisYearBirthday,
      followingBirthdayDate: followingYearBirthday,
      turningAge: currentYear - birthYear,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      observanceNote,
      nextTrueLeapBirthday,
    };
  }

  const nextBirthdayDate =
    thisYearBirthday.getTime() > todayMidnight.getTime()
      ? thisYearBirthday
      : resolveBirthdayInYear(birthMonth, birthDay, currentYear + 1);

  const diffMs = Math.max(0, nextBirthdayDate.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isBirthdayToday: false,
    isLeapDayBirth,
    nextBirthdayDate,
    followingBirthdayDate: nextBirthdayDate,
    turningAge: nextBirthdayDate.getFullYear() - birthYear,
    days,
    hours,
    minutes,
    seconds,
    observanceNote,
    nextTrueLeapBirthday,
  };
}
