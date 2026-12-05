export const MIN_BIRTH_YEAR = 1945;

export const MONTH_OPTIONS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year, month) {
  const m = Number(month);
  const y = Number(year);
  if (!Number.isInteger(m) || m < 1 || m > 12) return 31;
  if (m === 2) {
    if (!Number.isInteger(y)) return 29;
    return isLeapYear(y) ? 29 : 28;
  }
  if ([4, 6, 9, 11].includes(m)) return 30;
  return 31;
}

export function validateBirthInput({ year, month, day }, referenceDate = new Date()) {
  const currentYear = referenceDate.getFullYear();
  const parsedYear = Number(year);
  const parsedMonth = Number(month);
  const parsedDay = Number(day);

  if (year === '' || year === null || year === undefined || Number.isNaN(parsedYear)) {
    return { valid: false, error: 'Please enter or select your birth year.', birthDate: null };
  }
  if (!Number.isInteger(parsedYear) || parsedYear < MIN_BIRTH_YEAR || parsedYear > currentYear) {
    return {
      valid: false,
      error: `Please select a valid birth year between ${MIN_BIRTH_YEAR} and ${currentYear}.`,
      birthDate: null,
    };
  }

  if (month === '' || month === null || month === undefined || Number.isNaN(parsedMonth)) {
    return { valid: false, error: 'Please select your birth month.', birthDate: null };
  }
  if (!Number.isInteger(parsedMonth) || parsedMonth < 1 || parsedMonth > 12) {
    return { valid: false, error: 'Please select a valid month from January to December.', birthDate: null };
  }

  if (day === '' || day === null || day === undefined || Number.isNaN(parsedDay)) {
    return { valid: false, error: 'Please select your birth date (day of the month).', birthDate: null };
  }

  const maxDay = getDaysInMonth(parsedYear, parsedMonth);
  if (!Number.isInteger(parsedDay) || parsedDay < 1 || parsedDay > maxDay) {
    const monthName = MONTH_OPTIONS[parsedMonth - 1]?.label ?? 'Selected month';
    if (parsedMonth === 2 && parsedDay === 29 && !isLeapYear(parsedYear)) {
      return {
        valid: false,
        error: `February ${parsedYear} only has 28 days because ${parsedYear} is not a leap year.`,
        birthDate: null,
      };
    }
    return {
      valid: false,
      error: `${monthName} ${parsedYear} has ${maxDay} days. Please choose a date between 1 and ${maxDay}.`,
      birthDate: null,
    };
  }

  const candidate = new Date(parsedYear, parsedMonth - 1, parsedDay, 0, 0, 0, 0);
  if (
    candidate.getFullYear() !== parsedYear ||
    candidate.getMonth() !== parsedMonth - 1 ||
    candidate.getDate() !== parsedDay
  ) {
    return { valid: false, error: 'The entered date is not a valid calendar date.', birthDate: null };
  }

  const todayMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    0,
    0,
    0,
    0
  );

  if (candidate.getTime() > todayMidnight.getTime()) {
    return {
      valid: false,
      error: 'Birth date cannot be in the future. Please choose today or an earlier date.',
      birthDate: null,
    };
  }

  return { valid: true, error: '', birthDate: candidate };
}

function calendarDaysBetween(startY, startM, startD, endY, endM, endD) {
  const startUtc = Date.UTC(startY, startM - 1, startD);
  const endUtc = Date.UTC(endY, endM - 1, endD);
  return Math.round((endUtc - startUtc) / 86400000);
}

export function addCalendarMonths(year, month, day, monthsToAdd) {
  const zeroMonth = year * 12 + (month - 1) + monthsToAdd;
  const targetYear = Math.floor(zeroMonth / 12);
  const targetMonth = (zeroMonth % 12) + 1;
  const maxDay = getDaysInMonth(targetYear, targetMonth);
  const targetDay = Math.min(day, maxDay);
  return { year: targetYear, month: targetMonth, day: targetDay };
}

export function calculateExactAge(birthDate, referenceDate = new Date()) {
  const bY = birthDate.getFullYear();
  const bM = birthDate.getMonth() + 1;
  const bD = birthDate.getDate();

  const rY = referenceDate.getFullYear();
  const rM = referenceDate.getMonth() + 1;
  const rD = referenceDate.getDate();

  if (calendarDaysBetween(bY, bM, bD, rY, rM, rD) < 0) {
    throw new Error('Birth date cannot be in the future.');
  }

  let totalCompletedMonths = (rY - bY) * 12 + (rM - bM);
  let anchor = addCalendarMonths(bY, bM, bD, totalCompletedMonths);

  if (calendarDaysBetween(anchor.year, anchor.month, anchor.day, rY, rM, rD) < 0) {
    totalCompletedMonths -= 1;
    anchor = addCalendarMonths(bY, bM, bD, totalCompletedMonths);
  }

  totalCompletedMonths = Math.max(0, totalCompletedMonths);
  const years = Math.floor(totalCompletedMonths / 12);
  const months = totalCompletedMonths % 12;
  const days = Math.max(0, calendarDaysBetween(anchor.year, anchor.month, anchor.day, rY, rM, rD));
  const totalDays = Math.max(0, calendarDaysBetween(bY, bM, bD, rY, rM, rD));

  return {
    years,
    months,
    days,
    totalCompletedYears: years,
    totalCompletedMonths,
    totalDays,
  };
}

export function formatBirthDate(birthDate) {
  return birthDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
