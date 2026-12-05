"""Life statistics and milestone calculations based on date of birth."""

from __future__ import annotations

import calendar
from dataclasses import dataclass
from datetime import date, datetime, time
from typing import Any, Optional

from age_calculator import calculate_completed_months, validate_date_of_birth

LIFE_STATS_ESTIMATE_NOTE = (
    "Because only your calendar date of birth is entered (without a specific time of birth), "
    "hours, minutes, and seconds lived are estimates calculated starting at 00:00:00 (midnight) "
    "on your birth date."
)


@dataclass(frozen=True)
class LifeStats:
    """Container for cumulative life statistics."""

    completed_months: int
    total_days: int
    approx_hours: int
    approx_minutes: int
    approx_seconds: int
    total_weeks: int
    remaining_week_days: int
    leap_days_experienced: int
    as_of: datetime


def _count_leap_days(start_date: date, end_date: date) -> int:
    """Count how many February 29 dates occurred between start_date and end_date inclusive."""
    count = 0
    for year in range(start_date.year, end_date.year + 1):
        if calendar.isleap(year):
            feb_29 = date(year, 2, 29)
            if start_date <= feb_29 <= end_date:
                count += 1
    return count


def calculate_life_statistics(
    dob: date,
    now: Optional[datetime] = None,
) -> LifeStats:
    """Calculate cumulative months, days, hours, minutes, and seconds lived.

    Args:
        dob: Valid date of birth.
        now: Optional reference datetime (defaults to current local datetime).

    Returns:
        LifeStats dataclass containing exact calendar months/days and estimated time units.
    """
    current_dt = now or datetime.now()
    current_date = current_dt.date()

    is_valid, error_msg = validate_date_of_birth(dob, current_date)
    if not is_valid:
        raise ValueError(error_msg)

    completed_months = calculate_completed_months(dob, current_date)
    total_days = (current_date - dob).days

    birth_midnight = datetime.combine(dob, time.min)
    elapsed_seconds_float = max(0.0, (current_dt - birth_midnight).total_seconds())

    approx_seconds = int(elapsed_seconds_float)
    approx_minutes = approx_seconds // 60
    approx_hours = approx_seconds // 3600
    total_weeks, remaining_week_days = divmod(total_days, 7)
    leap_days_experienced = _count_leap_days(dob, current_date)

    return LifeStats(
        completed_months=completed_months,
        total_days=total_days,
        approx_hours=approx_hours,
        approx_minutes=approx_minutes,
        approx_seconds=approx_seconds,
        total_weeks=total_weeks,
        remaining_week_days=remaining_week_days,
        leap_days_experienced=leap_days_experienced,
        as_of=current_dt,
    )


def get_life_milestones(
    dob: date,
    now: Optional[datetime] = None,
) -> list[dict[str, Any]]:
    """Compute progress toward notable numeric life milestones."""
    stats = calculate_life_statistics(dob, now)

    milestone_specs = [
        ("1,000 Days", "days", stats.total_days, 1_000),
        ("5,000 Days", "days", stats.total_days, 5_000),
        ("10,000 Days", "days", stats.total_days, 10_000),
        ("20,000 Days", "days", stats.total_days, 20_000),
        ("250,000 Hours", "hours", stats.approx_hours, 250_000),
        ("500,000 Hours", "hours", stats.approx_hours, 500_000),
        ("1 Billion Seconds", "seconds", stats.approx_seconds, 1_000_000_000),
        ("2 Billion Seconds", "seconds", stats.approx_seconds, 2_000_000_000),
    ]

    results: list[dict[str, Any]] = []
    for label, unit, current_val, target_val in milestone_specs:
        pct = min(100.0, round((current_val / target_val) * 100.0, 1))
        results.append(
            {
                "milestone": label,
                "unit": unit,
                "current_value": current_val,
                "target_value": target_val,
                "progress_pct": pct,
                "achieved": current_val >= target_val,
            }
        )
    return results
