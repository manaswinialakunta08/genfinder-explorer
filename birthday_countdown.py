"""Next birthday calculation and live countdown logic with Feb 29 safety."""

from __future__ import annotations

import calendar
from dataclasses import dataclass
from datetime import date, datetime, time
from typing import Optional

from age_calculator import validate_date_of_birth


@dataclass(frozen=True)
class BirthdayCountdown:
    """Represents the user's upcoming birthday state and countdown."""

    is_birthday_today: bool
    is_leap_day_birth: bool
    next_birthday_date: date
    next_birthday_datetime: datetime
    turning_age: int
    days: int
    hours: int
    minutes: int
    seconds: int
    observance_note: str
    next_true_leap_birthday: Optional[date]


def resolve_birthday_in_year(dob: date, year: int) -> date:
    """Safely resolve a birth date inside a target calendar year.

    For February 29 birthdays in non-leap years, observes the birthday on
    February 28 to prevent invalid-date errors.
    """
    if dob.month == 2 and dob.day == 29 and not calendar.isleap(year):
        return date(year, 2, 28)
    return date(year, dob.month, dob.day)


def _find_next_true_leap_birthday(reference_date: date) -> date:
    """Find the next February 29 date on or after reference_date."""
    year = reference_date.year
    while True:
        if calendar.isleap(year):
            candidate = date(year, 2, 29)
            if candidate >= reference_date:
                return candidate
        year += 1


def calculate_birthday_countdown(
    dob: date,
    now: Optional[datetime] = None,
) -> BirthdayCountdown:
    """Calculate the live countdown to the user's next birthday.

    Handles today-is-birthday celebrations and February 29 leap-year birthdays safely.
    """
    current_dt = now or datetime.now()
    current_date = current_dt.date()

    is_valid, error_msg = validate_date_of_birth(dob, current_date)
    if not is_valid:
        raise ValueError(error_msg)

    is_leap_day_birth = dob.month == 2 and dob.day == 29
    this_year_birthday = resolve_birthday_in_year(dob, current_date.year)

    observance_note = ""
    next_true_leap_birthday: Optional[date] = None
    if is_leap_day_birth:
        next_true_leap_birthday = _find_next_true_leap_birthday(current_date)
        if calendar.isleap(current_date.year):
            observance_note = (
                "Born on Leap Day (February 29). This year is a leap year, so your "
                "birthday falls on February 29."
            )
        else:
            observance_note = (
                f"Born on Leap Day (February 29). In non-leap years, your annual "
                f"birthday is observed on February 28 (next true Feb 29 birthday: "
                f"{next_true_leap_birthday.strftime('%B %d, %Y')})."
            )

    if current_date == this_year_birthday:
        next_year_bday = resolve_birthday_in_year(dob, current_date.year + 1)
        return BirthdayCountdown(
            is_birthday_today=True,
            is_leap_day_birth=is_leap_day_birth,
            next_birthday_date=this_year_birthday,
            next_birthday_datetime=datetime.combine(next_year_bday, time.min),
            turning_age=current_date.year - dob.year,
            days=0,
            hours=0,
            minutes=0,
            seconds=0,
            observance_note=observance_note,
            next_true_leap_birthday=next_true_leap_birthday,
        )

    if this_year_birthday > current_date:
        target_birthday = this_year_birthday
    else:
        target_birthday = resolve_birthday_in_year(dob, current_date.year + 1)

    target_dt = datetime.combine(target_birthday, time.min)
    delta = target_dt - current_dt
    total_seconds = max(0, int(delta.total_seconds()))

    days, rem_seconds = divmod(total_seconds, 86_400)
    hours, rem_seconds = divmod(rem_seconds, 3_600)
    minutes, seconds = divmod(rem_seconds, 60)

    return BirthdayCountdown(
        is_birthday_today=False,
        is_leap_day_birth=is_leap_day_birth,
        next_birthday_date=target_birthday,
        next_birthday_datetime=target_dt,
        turning_age=target_birthday.year - dob.year,
        days=days,
        hours=hours,
        minutes=minutes,
        seconds=seconds,
        observance_note=observance_note,
        next_true_leap_birthday=next_true_leap_birthday,
    )
