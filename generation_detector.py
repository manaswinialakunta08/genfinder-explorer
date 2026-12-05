"""Generation classification logic and structured timeline dataset."""

from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import date
from pathlib import Path
from typing import Any, Optional

import pandas as pd

DATA_FILE = Path(__file__).resolve().parent / "data" / "generations.json"

GENERATION_BOUNDARY_NOTE = (
    "Generation birth-year boundaries are approximate and can vary slightly across "
    "research organizations (such as Pew Research Center, McCrindle, and the U.S. Census Bureau)."
)


@dataclass(frozen=True)
class GenerationMatch:
    """Represents the detected generation for a birth date."""

    id: str
    name: str
    short_name: str
    birth_year: int
    start_year: int
    end_year: Optional[int]
    year_range_label: str
    summary: str
    characteristics: list[str]
    tech_cultural_developments: list[str]
    accent_color: str
    is_pre_silent: bool = False


def load_generations() -> list[dict[str, Any]]:
    """Load generation definitions from the local JSON dataset."""
    with DATA_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def detect_generation(dob_or_year: date | int) -> GenerationMatch:
    """Detect the generation corresponding to a birth date or birth year.

    Classifications:
        - Silent Generation: 1928–1945
        - Baby Boomers: 1946–1964
        - Generation X: 1965–1980
        - Millennials: 1981–1996
        - Generation Z: 1997–2012
        - Generation Alpha: 2013–2024
        - Generation Beta: 2025 onwards
    """
    birth_year = dob_or_year.year if isinstance(dob_or_year, date) else int(dob_or_year)
    generations = load_generations()

    if birth_year < 1928:
        return GenerationMatch(
            id="pre_silent",
            name="Greatest Generation (Pre-1928)",
            short_name="Pre-1928",
            birth_year=birth_year,
            start_year=1900,
            end_year=1927,
            year_range_label="Before 1928",
            summary=(
                "Born prior to the Silent Generation range (1928–1945), this cohort "
                "experienced the early 20th century, the Great Depression, and World War II as young adults."
            ),
            characteristics=[
                "Broadly associated with resilience, civic service, and community solidarity during global crises.",
                "Witnessed the transition from horse-drawn transport and early radio to modern aviation and television.",
            ],
            tech_cultural_developments=[
                "Widespread electrification, automobiles, and commercial radio broadcasting",
                "Early cinema, penicillin discovery, and mid-century industrial expansion",
            ],
            accent_color="#64748B",
            is_pre_silent=True,
        )

    for gen in generations:
        start_y = gen["start_year"]
        end_y = gen["end_year"]
        if (end_y is None and birth_year >= start_y) or (
            end_y is not None and start_y <= birth_year <= end_y
        ):
            return GenerationMatch(
                id=gen["id"],
                name=gen["name"],
                short_name=gen["short_name"],
                birth_year=birth_year,
                start_year=start_y,
                end_year=end_y,
                year_range_label=gen["year_range_label"],
                summary=gen["summary"],
                characteristics=list(gen["characteristics"]),
                tech_cultural_developments=list(gen["tech_cultural_developments"]),
                accent_color=gen["accent_color"],
                is_pre_silent=False,
            )

    raise ValueError(f"Unable to classify birth year: {birth_year}")


def get_generation_dataframe(reference_year: Optional[int] = None) -> pd.DataFrame:
    """Return a structured DataFrame of all generations for analysis and charts."""
    current_year = reference_year or date.today().year
    # Display Generation Beta up to at least 2039 or current_year + 10 for visual timeline balance
    ongoing_end_year = max(2039, current_year + 5)

    rows: list[dict[str, Any]] = []
    for gen in load_generations():
        start_y = gen["start_year"]
        end_y = gen["end_year"]
        display_end = end_y if end_y is not None else ongoing_end_year
        span_years = (display_end - start_y) + 1 if end_y is not None else None
        midpoint = (start_y + display_end) / 2
        rows.append(
            {
                "id": gen["id"],
                "name": gen["name"],
                "short_name": gen["short_name"],
                "start_year": start_y,
                "end_year": end_y,
                "display_end_year": display_end,
                "span_years": span_years if span_years is not None else (display_end - start_y + 1),
                "is_ongoing": end_y is None,
                "year_range_label": gen["year_range_label"],
                "midpoint_year": midpoint,
                "summary": gen["summary"],
                "accent_color": gen["accent_color"],
            }
        )
    return pd.DataFrame(rows)
