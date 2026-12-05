"""Generation insights, historical context, and comparison helpers."""

from __future__ import annotations

from datetime import date
from typing import Any, Optional

import pandas as pd

from generation_detector import get_generation_dataframe, load_generations

GENERATION_PERSPECTIVE_DISCLAIMER = (
    "Generational profiles summarize broad demographic, cultural, and technological trends "
    "often studied by sociologists and demographers. Individuals within any cohort vary widely "
    "in their experiences, values, and backgrounds."
)


def get_all_generation_insights() -> list[dict[str, Any]]:
    """Return full generational insights ordered chronologically."""
    return load_generations()


def get_generation_insight_by_id(gen_id: str) -> Optional[dict[str, Any]]:
    """Look up detailed insights for a specific generation by its identifier."""
    for gen in load_generations():
        if gen["id"] == gen_id:
            return gen
    return None


def get_generation_comparison_table(reference_year: Optional[int] = None) -> pd.DataFrame:
    """Build a clean summary DataFrame comparing generation ranges and durations."""
    current_year = reference_year or date.today().year
    df = get_generation_dataframe(reference_year=current_year)

    table = pd.DataFrame(
        {
            "Generation": df["name"],
            "Birth-Year Range": df["year_range_label"],
            "Start Year": df["start_year"],
            "End Year": df["end_year"].apply(
                lambda y: str(int(y)) if pd.notna(y) else "Ongoing"
            ),
            "Approx. Cohort Span": df.apply(
                lambda r: "Ongoing (2025+)"
                if r["is_ongoing"]
                else f"{int(r['span_years'])} years",
                axis=1,
            ),
            "Approx. Age Range Today": df.apply(
                lambda r: f"0–{max(0, current_year - int(r['start_year']))} yrs"
                if r["is_ongoing"]
                else f"{max(0, current_year - int(r['end_year']))}–{max(0, current_year - int(r['start_year']))} yrs",
                axis=1,
            ),
        }
    )
    return table
