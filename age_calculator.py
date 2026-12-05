"""Accurate calendar-based age calculation and date-of-birth validation."""

from __future__ import annotations

import calendar
from dataclasses import dataclass
from datetime import date
from typing import Optional

MIN_SUPPORTED_BIRTH_YEAR = 1900


@dataclass(frozen=True)
class AgeResult:
    """Represents an exact calendar-based age breakdown."""

    years: int
    months: int
    days: int
    total_completed_months: int
    total_days: int
    reference_date: date


def validate_date_of_birth(
    dob: Optional[date],
    reference_date: Optional[date] = None,
) -> tuple[bool, str]:
    """Validate that the submitted date of birth is valid and not in the future.

    Args:
        dob: Date of birth provided by the user.
        reference_date: Optional date to validate against (defaults to today).

    Returns:
        A tuple of (is_valid, error_message).
    """
    today = reference_date or date.today()

    if dob is None or not isinstance(dob, date):
        return False, "Please select a valid date of birth."

    if dob > today:
        return (
            False,
            f"Date of birth ({dob.strftime('%B %d, %Y')}) cannot be in the future. "
            f"Please choose a date on or before {today.strftime('%B %d, %Y')}.",
        )

    if dob.year < MIN_SUPPORTED_BIRTH_YEAR:
        return (
            False,
            f"Please enter a birth year from {MIN_SUPPORTED_BIRTH_YEAR} onwards.",
        )

    return True, ""


def add_calendar_months(start_date: date, months: int) -> date:
    """Add a number of calendar months to a date, clamping to month end if needed."""
    total_months = (start_date.year * 12 + (start_date.month - 1)) + months
    target_year, zero_based_month = divmod(total_months, 12)
    target_month = zero_based_month + 1
    last_day_of_target_month = calendar.monthrange(target_year, target_month)[1]
    target_day = min(start_date.day, last_day_of_target_month)
    return date(target_year, target_month, target_day)


def calculate_completed_months(
    dob: date,
    reference_date: Optional[date] = None,
) -> int:
    """Calculate the exact number of completed calendar months lived."""
    ref = reference_date or date.today()
    is_valid, error_msg = validate_date_of_birth(dob, ref)
    if not is_valid:
        raise ValueError(error_msg)

    months_diff = (ref.year - dob.year) * 12 + (ref.month - dob.month)
    anchor_date = add_calendar_months(dob, months_diff)
    if anchor_date > ref:
        months_diff -= 1
    return max(0, months_diff)


def calculate_exact_age(
    dob: date,
    reference_date: Optional[date] = None,
) -> AgeResult:
    """Calculate exact calendar age in years, remaining months, and remaining days.

    Uses calendar-month anchoring rather than dividing total days by 365,
    ensuring accurate handling of varying month lengths and leap years.
    """
    ref = reference_date or date.today()
    is_valid, error_msg = validate_date_of_birth(dob, ref)
    if not is_valid:
        raise ValueError(error_msg)

    total_completed_months = calculate_completed_months(dob, ref)
    years, remaining_months = divmod(total_completed_months, 12)
    anchor_date = add_calendar_months(dob, total_completed_months)
    remaining_days = (ref - anchor_date).days
    total_days = (ref - dob).days

    return AgeResult(
        years=years,
        months=remaining_months,
        days=remaining_days,
        total_completed_months=total_completed_months,
        total_days=total_days,
        reference_date=ref,
    )


def format_age_breakdown(age: AgeResult) -> str:
    """Format an AgeResult into a clean human-readable sentence fragment."""
    y_label = "year" if age.years == 1 else "years"
    m_label = "month" if age.months == 1 else "months"
    d_label = "day" if age.days == 1 else "days"
    return f"{age.years} {y_label}, {age.months} {m_label}, {age.days} {d_label}"
