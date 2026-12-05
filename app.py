"""GenFinder — Professional Age & Generation Insights Application."""

from __future__ import annotations

import html
from datetime import date, datetime
from pathlib import Path
from typing import Optional

import pandas as pd
import plotly.graph_objects as go
import streamlit as st

from age_calculator import (
    MIN_SUPPORTED_BIRTH_YEAR,
    calculate_exact_age,
    format_age_breakdown,
    validate_date_of_birth,
)
from birthday_countdown import calculate_birthday_countdown
from generation_detector import (
    GENERATION_BOUNDARY_NOTE,
    detect_generation,
    get_generation_dataframe,
)
from generation_insights import (
    GENERATION_PERSPECTIVE_DISCLAIMER,
    get_all_generation_insights,
    get_generation_comparison_table,
)
from life_statistics import (
    LIFE_STATS_ESTIMATE_NOTE,
    calculate_life_statistics,
    get_life_milestones,
)

BASE_DIR = Path(__file__).resolve().parent
ASSETS_DIR = BASE_DIR / "assets"

NAV_PAGES = [
    "Home",
    "My Dashboard",
    "Life Statistics",
    "Generation Insights",
    "About GenFinder",
]

# Crisp inline SVG icons (Lucide-inspired, navy/blue monochrome)
ICONS = {
    "calendar": (
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" '
        'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
        '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>'
        '<line x1="16" y1="2" x2="16" y2="6"></line>'
        '<line x1="8" y1="2" x2="8" y2="6"></line>'
        '<line x1="3" y1="10" x2="21" y2="10"></line></svg>'
    ),
    "layers": (
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" '
        'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
        '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>'
        '<polyline points="2 17 12 22 22 17"></polyline>'
        '<polyline points="2 12 12 17 22 12"></polyline></svg>'
    ),
    "clock": (
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" '
        'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
        '<circle cx="12" cy="12" r="10"></circle>'
        '<polyline points="12 6 12 12 16 14"></polyline></svg>'
    ),
    "sun": (
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" '
        'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
        '<circle cx="12" cy="12" r="5"></circle>'
        '<line x1="12" y1="1" x2="12" y2="3"></line>'
        '<line x1="12" y1="21" x2="12" y2="23"></line>'
        '<line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>'
        '<line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>'
        '<line x1="1" y1="12" x2="3" y2="12"></line>'
        '<line x1="21" y1="12" x2="23" y2="12"></line>'
        '<line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>'
        '<line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
    ),
    "activity": (
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" '
        'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
        '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>'
    ),
    "gift": (
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" '
        'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
        '<polyline points="20 12 20 22 4 22 4 12"></polyline>'
        '<rect x="2" y="7" width="20" height="5"></rect>'
        '<line x1="12" y1="22" x2="12" y2="7"></line>'
        '<path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>'
        '<path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path></svg>'
    ),
    "compass": (
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" '
        'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
        '<circle cx="12" cy="12" r="10"></circle>'
        '<polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>'
    ),
    "timer": (
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" '
        'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
        '<line x1="10" y1="2" x2="14" y2="2"></line>'
        '<line x1="12" y1="14" x2="15" y2="11"></line>'
        '<circle cx="12" cy="14" r="8"></circle></svg>'
    ),
}


def load_css() -> None:
    """Inject custom CSS stylesheet into the Streamlit application."""
    css_path = ASSETS_DIR / "styles.css"
    if css_path.exists():
        css = css_path.read_text(encoding="utf-8")
        st.markdown(f"<style>{css}</style>", unsafe_allow_html=True)


def init_session_state() -> None:
    """Initialize required session state keys safely."""
    if "submitted_dob" not in st.session_state:
        st.session_state.submitted_dob = None
    if "nav_page" not in st.session_state:
        st.session_state.nav_page = "Home"
    if "dob_validation_error" not in st.session_state:
        st.session_state.dob_validation_error = ""


def navigate_to(page_name: str) -> None:
    """Switch active navigation page and rerun cleanly."""
    st.session_state.nav_page = page_name
    st.rerun()


def render_metric_card(
    label: str,
    value: str,
    subtext: str = "",
    icon_key: str = "activity",
) -> str:
    """Return HTML markup for a styled metric card."""
    icon_svg = ICONS.get(icon_key, ICONS["activity"])
    safe_label = html.escape(label)
    safe_value = html.escape(value)
    safe_sub = html.escape(subtext)
    sub_html = f'<div class="gf-metric-sub">{safe_sub}</div>' if safe_sub else ""
    return (
        f'<div class="gf-metric-card">'
        f'  <div class="gf-metric-header">'
        f'    <span class="gf-metric-label">{safe_label}</span>'
        f'    <span class="gf-metric-icon">{icon_svg}</span>'
        f"  </div>"
        f'  <div class="gf-metric-value">{safe_value}</div>'
        f"  {sub_html}"
        f"</div>"
    )


def build_generation_timeline_chart(
    birth_year: Optional[int] = None,
    active_gen_id: Optional[str] = None,
) -> go.Figure:
    """Create a Plotly horizontal timeline highlighting the user's generation."""
    df = get_generation_dataframe()
    df_ordered = df.iloc[::-1].reset_index(drop=True)

    colors = []
    line_colors = []
    line_widths = []
    for _, row in df_ordered.iterrows():
        if active_gen_id and row["id"] == active_gen_id:
            colors.append("#1D4ED8")
            line_colors.append("#0F172A")
            line_widths.append(1.5)
        else:
            colors.append("#CBD5E1")
            line_colors.append("#94A3B8")
            line_widths.append(0.8)

    text_labels = [
        f"{row['year_range_label']}" for _, row in df_ordered.iterrows()
    ]

    fig = go.Figure()
    fig.add_trace(
        go.Bar(
            y=df_ordered["name"],
            x=df_ordered["span_years"],
            base=df_ordered["start_year"],
            orientation="h",
            marker=dict(
                color=colors,
                line=dict(color=line_colors, width=line_widths),
                cornerradius=6,
            ),
            text=text_labels,
            textposition="inside",
            insidetextanchor="middle",
            textfont=dict(
                color=[
                    "#FFFFFF" if (active_gen_id and row["id"] == active_gen_id) else "#0F172A"
                    for _, row in df_ordered.iterrows()
                ],
                size=12,
                family="Inter, sans-serif",
            ),
            customdata=df_ordered[["year_range_label", "summary"]].values,
            hovertemplate=(
                "<b>%{y}</b><br>"
                "Birth Years: %{customdata[0]}<br>"
                "%{customdata[1]}<extra></extra>"
            ),
            showlegend=False,
        )
    )

    if birth_year is not None:
        fig.add_vline(
            x=birth_year,
            line_width=2,
            line_dash="dash",
            line_color="#0F172A",
            annotation_text=f"Your Birth Year ({birth_year})",
            annotation_position="top",
            annotation_font=dict(color="#0F172A", size=12, family="Inter, sans-serif"),
            annotation_bgcolor="#EFF6FF",
            annotation_bordercolor="#93C5FD",
            annotation_borderwidth=1,
            annotation_borderpad=4,
        )

    fig.update_layout(
        title=dict(
            text="Generational Timeline (1928 – Present)",
            font=dict(size=16, color="#0F172A", family="Inter, sans-serif"),
            x=0,
        ),
        xaxis=dict(
            title="Birth Year",
            range=[1924, max(2042, (birth_year or 2026) + 5)],
            gridcolor="#F1F5F9",
            zeroline=False,
            tickfont=dict(color="#475569", size=11),
        ),
        yaxis=dict(
            title="",
            tickfont=dict(color="#0F172A", size=12),
        ),
        plot_bgcolor="#FFFFFF",
        paper_bgcolor="#FFFFFF",
        margin=dict(l=10, r=20, t=55, b=35),
        height=370,
    )
    return fig


def build_generation_comparison_chart(active_gen_id: Optional[str] = None) -> go.Figure:
    """Create a Plotly chart comparing generation birth-year spans in years."""
    df = get_generation_dataframe()
    colors = [
        "#1D4ED8" if (active_gen_id and row["id"] == active_gen_id) else "#93C5FD"
        for _, row in df.iterrows()
    ]
    labels = [
        f"{int(row['span_years'])} yrs+" if row["is_ongoing"] else f"{int(row['span_years'])} yrs"
        for _, row in df.iterrows()
    ]

    fig = go.Figure(
        go.Bar(
            x=df["short_name"],
            y=df["span_years"],
            marker=dict(
                color=colors,
                line=dict(color="#1E3A8A", width=0.8),
                cornerradius=6,
            ),
            text=labels,
            textposition="outside",
            textfont=dict(color="#0F172A", size=12, family="Inter, sans-serif"),
            customdata=df[["name", "year_range_label"]].values,
            hovertemplate=(
                "<b>%{customdata[0]}</b><br>"
                "Range: %{customdata[1]}<br>"
                "Displayed Span: %{text}<extra></extra>"
            ),
        )
    )
    fig.update_layout(
        title=dict(
            text="Comparison of Generational Cohort Spans",
            font=dict(size=16, color="#0F172A", family="Inter, sans-serif"),
            x=0,
        ),
        xaxis=dict(title="", tickfont=dict(color="#0F172A", size=12)),
        yaxis=dict(
            title="Cohort Length (Years)",
            range=[0, max(df["span_years"]) + 5],
            gridcolor="#F1F5F9",
            tickfont=dict(color="#475569", size=11),
        ),
        plot_bgcolor="#FFFFFF",
        paper_bgcolor="#FFFFFF",
        margin=dict(l=10, r=15, t=50, b=35),
        height=340,
        showlegend=False,
    )
    return fig


def build_milestone_progress_chart(dob: date) -> go.Figure:
    """Create a Plotly horizontal progress chart for numeric life milestones."""
    milestones = get_life_milestones(dob)
    df = pd.DataFrame(milestones).iloc[::-1].reset_index(drop=True)

    colors = ["#1E3A8A" if achieved else "#60A5FA" for achieved in df["achieved"]]
    text_vals = [
        f"{pct:.0f}% (Achieved)" if ach else f"{pct:.1f}%"
        for pct, ach in zip(df["progress_pct"], df["achieved"])
    ]

    fig = go.Figure(
        go.Bar(
            y=df["milestone"],
            x=df["progress_pct"],
            orientation="h",
            marker=dict(color=colors, cornerradius=6),
            text=text_vals,
            textposition="outside",
            textfont=dict(color="#0F172A", size=11.5, family="Inter, sans-serif"),
            customdata=df[["current_value", "target_value", "unit"]].values,
            hovertemplate=(
                "<b>%{y}</b><br>"
                "Current: %{customdata[0]:,} %{customdata[2]}<br>"
                "Target: %{customdata[1]:,} %{customdata[2]}<br>"
                "Progress: %{x:.1f}%<extra></extra>"
            ),
        )
    )
    fig.update_layout(
        title=dict(
            text="Life Milestone Progress",
            font=dict(size=16, color="#0F172A", family="Inter, sans-serif"),
            x=0,
        ),
        xaxis=dict(
            title="Completion (%)",
            range=[0, 122],
            gridcolor="#F1F5F9",
            tickfont=dict(color="#475569", size=11),
        ),
        yaxis=dict(title="", tickfont=dict(color="#0F172A", size=12)),
        plot_bgcolor="#FFFFFF",
        paper_bgcolor="#FFFFFF",
        margin=dict(l=10, r=20, t=50, b=35),
        height=350,
        showlegend=False,
    )
    return fig


def build_birthday_cycle_chart(dob: date) -> go.Figure:
    """Create a donut chart showing progress through the current birthday year."""
    now = datetime.now()
    countdown = calculate_birthday_countdown(dob, now)
    if countdown.is_birthday_today:
        days_elapsed = 365
        days_remaining = 0
    else:
        days_remaining = countdown.days + (1 if countdown.hours > 0 else 0)
        days_elapsed = max(0, 365 - days_remaining)

    fig = go.Figure(
        go.Pie(
            labels=["Days Completed This Year", "Days Until Next Birthday"],
            values=[days_elapsed, days_remaining],
            hole=0.64,
            marker=dict(colors=["#1E3A8A", "#DBEAFE"], line=dict(color="#FFFFFF", width=2)),
            textinfo="percent",
            textfont=dict(size=12, family="Inter, sans-serif"),
            hovertemplate="<b>%{label}</b><br>%{value} days (%{percent})<extra></extra>",
        )
    )
    center_label = "Today!" if countdown.is_birthday_today else f"{countdown.days}d left"
    fig.add_annotation(
        text=f"<b>{center_label}</b>",
        x=0.5,
        y=0.5,
        font=dict(size=16, color="#0F172A", family="Inter, sans-serif"),
        showarrow=False,
    )
    fig.update_layout(
        title=dict(
            text="Current Birthday-Year Progress",
            font=dict(size=16, color="#0F172A", family="Inter, sans-serif"),
            x=0,
        ),
        paper_bgcolor="#FFFFFF",
        margin=dict(l=10, r=10, t=50, b=20),
        height=350,
        legend=dict(
            orientation="h",
            yanchor="bottom",
            y=-0.08,
            xanchor="center",
            x=0.5,
            font=dict(size=11.5, color="#334155"),
        ),
    )
    return fig


def render_sidebar() -> None:
    """Render sidebar branding, navigation, and active profile summary."""
    with st.sidebar:
        logo_path = ASSETS_DIR / "logo.svg"
        logo_svg = logo_path.read_text(encoding="utf-8") if logo_path.exists() else ""
        st.markdown(
            f"""
            <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:1.25rem; padding-bottom:1rem; border-bottom:1px solid #E2E8F0;">
                <div>{logo_svg}</div>
                <div>
                    <div style="font-size:1.15rem; font-weight:800; color:#0F172A; line-height:1.15;">GenFinder</div>
                    <div style="font-size:0.78rem; color:#64748B;">Age &amp; Generation Insights</div>
                </div>
            </div>
            """,
            unsafe_allow_html=True,
        )

        st.markdown(
            '<div style="font-size:0.74rem; font-weight:700; text-transform:uppercase; '
            'letter-spacing:0.06em; color:#64748B; margin-bottom:0.4rem;">Navigation</div>',
            unsafe_allow_html=True,
        )

        current_index = NAV_PAGES.index(st.session_state.nav_page)
        selected_page = st.radio(
            "Navigation",
            options=NAV_PAGES,
            index=current_index,
            label_visibility="collapsed",
        )
        if selected_page != st.session_state.nav_page:
            st.session_state.nav_page = selected_page
            st.rerun()

        st.markdown("<div style='height:1rem;'></div>", unsafe_allow_html=True)

        submitted_dob: Optional[date] = st.session_state.submitted_dob
        if submitted_dob is not None:
            gen = detect_generation(submitted_dob)
            st.markdown(
                f"""
                <div class="gf-card-muted" style="padding:0.95rem 1rem;">
                    <div style="font-size:0.72rem; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#64748B;">
                        Active Profile
                    </div>
                    <div style="font-size:0.95rem; font-weight:700; color:#0F172A; margin-top:0.25rem;">
                        {submitted_dob.strftime('%B %d, %Y')}
                    </div>
                    <div style="margin-top:0.4rem;">
                        <span class="gf-badge">{html.escape(gen.name)}</span>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )
            st.markdown("<div style='height:0.55rem;'></div>", unsafe_allow_html=True)
            if st.button("Change Date of Birth", width="stretch"):
                navigate_to("Home")
        else:
            st.markdown(
                """
                <div class="gf-card-muted" style="padding:0.95rem 1rem;">
                    <div style="font-size:0.78rem; font-weight:600; color:#0F172A;">
                        No Date Submitted Yet
                    </div>
                    <div style="font-size:0.8rem; color:#64748B; margin-top:0.25rem; line-height:1.45;">
                        Enter your birth date on the Home page to unlock personalized dashboards and live counters.
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )


def render_empty_dob_prompt(page_title: str) -> None:
    """Display a clean empty state when results are accessed before DOB submission."""
    st.markdown(
        f'<h1 class="gf-page-title">{html.escape(page_title)}</h1>'
        f'<p class="gf-page-subtitle">Submit your date of birth to unlock personalized calculations.</p>',
        unsafe_allow_html=True,
    )
    st.markdown(
        """
        <div class="gf-card" style="max-width:620px; padding:1.8rem;">
            <span class="gf-badge">Action Required</span>
            <h3 style="margin:0.8rem 0 0.45rem 0; color:#0F172A; font-size:1.2rem;">
                Enter Your Date of Birth First
            </h3>
            <p style="color:#475569; font-size:0.95rem; line-height:1.55; margin-bottom:0.2rem;">
                GenFinder keeps all personal calculations hidden until you submit a valid date of birth
                using the <strong>Discover My Generation</strong> button on the Home page.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )
    st.markdown("<div style='height:0.75rem;'></div>", unsafe_allow_html=True)
    if st.button("Go to Home & Enter Date of Birth"):
        navigate_to("Home")


def render_home_page() -> None:
    """Render the landing page and validated Date of Birth submission form."""
    st.markdown(
        """
        <div class="gf-hero">
            <span class="gf-badge">Calendar-Accurate Insights</span>
            <h1 style="font-size:2.15rem; font-weight:800; color:#0F172A; letter-spacing:-0.03em; margin:0.7rem 0 0.45rem 0; line-height:1.18;">
                Discover Your Generation &amp; Exact Life Timeline
            </h1>
            <p style="font-size:1.02rem; color:#475569; max-width:720px; line-height:1.6; margin:0;">
                Enter your complete date of birth to calculate your exact calendar age, identify your
                generational cohort, explore live life statistics, and track a real-time countdown to your next birthday.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    col_form, col_info = st.columns([1.25, 1], gap="large")

    with col_form:
        st.markdown(
            '<div class="gf-section-title">Enter Your Date of Birth</div>',
            unsafe_allow_html=True,
        )
        with st.form("dob_submission_form", clear_on_submit=False):
            default_val: Optional[date] = st.session_state.submitted_dob
            selected_dob = st.date_input(
                "Complete Date of Birth",
                value=default_val,
                min_value=date(MIN_SUPPORTED_BIRTH_YEAR, 1, 1),
                max_value=date.today(),
                format="YYYY-MM-DD",
                help="Select or type your birth date (YYYY-MM-DD). Future dates are not permitted.",
            )
            st.caption(
                f"Accepted dates: {MIN_SUPPORTED_BIRTH_YEAR}-01-01 through today "
                f"({date.today().strftime('%Y-%m-%d')})."
            )
            submitted = st.form_submit_button(
                "Discover My Generation",
                width="stretch",
            )

            if submitted:
                is_valid, error_msg = validate_date_of_birth(selected_dob)
                if not is_valid:
                    st.session_state.dob_validation_error = error_msg
                else:
                    st.session_state.dob_validation_error = ""
                    st.session_state.submitted_dob = selected_dob
                    st.session_state.nav_page = "My Dashboard"
                    st.rerun()

        if st.session_state.dob_validation_error:
            st.error(st.session_state.dob_validation_error)

        if st.session_state.submitted_dob is not None:
            saved_dob: date = st.session_state.submitted_dob
            st.success(
                f"Active date of birth: {saved_dob.strftime('%B %d, %Y')}. "
                "Your results are ready on My Dashboard and Life Statistics."
            )
            if st.button("Open My Dashboard"):
                navigate_to("My Dashboard")

    with col_info:
        st.markdown(
            '<div class="gf-section-title">What You Will Discover</div>',
            unsafe_allow_html=True,
        )
        st.markdown(
            f"""
            <div class="gf-card" style="margin-bottom:0.85rem; height:auto;">
                <div style="display:flex; gap:0.8rem; align-items:flex-start;">
                    <span class="gf-metric-icon">{ICONS["calendar"]}</span>
                    <div>
                        <div style="font-weight:700; color:#0F172A; font-size:0.98rem;">Exact Calendar Age</div>
                        <div style="color:#475569; font-size:0.88rem; margin-top:0.2rem; line-height:1.45;">
                            Years, remaining months, and remaining days computed via true calendar-month anchoring.
                        </div>
                    </div>
                </div>
            </div>
            <div class="gf-card" style="margin-bottom:0.85rem; height:auto;">
                <div style="display:flex; gap:0.8rem; align-items:flex-start;">
                    <span class="gf-metric-icon">{ICONS["layers"]}</span>
                    <div>
                        <div style="font-weight:700; color:#0F172A; font-size:0.98rem;">Generation Profile &amp; Timeline</div>
                        <div style="color:#475569; font-size:0.88rem; margin-top:0.2rem; line-height:1.45;">
                            Classification from Silent Generation to Generation Beta with interactive timeline charts.
                        </div>
                    </div>
                </div>
            </div>
            <div class="gf-card" style="height:auto;">
                <div style="display:flex; gap:0.8rem; align-items:flex-start;">
                    <span class="gf-metric-icon">{ICONS["timer"]}</span>
                    <div>
                        <div style="font-weight:700; color:#0F172A; font-size:0.98rem;">Live Countdown &amp; Life Metrics</div>
                        <div style="color:#475569; font-size:0.88rem; margin-top:0.2rem; line-height:1.45;">
                            Second-by-second birthday countdown plus total months, days, hours, minutes, and seconds lived.
                        </div>
                    </div>
                </div>
            </div>
            """,
            unsafe_allow_html=True,
        )


@st.fragment(run_every=1)
def render_live_birthday_countdown(dob: date) -> None:
    """Live fragment that updates the birthday countdown every second."""
    now = datetime.now()
    countdown = calculate_birthday_countdown(dob, now)

    if countdown.is_birthday_today:
        st.markdown(
            f"""
            <div class="gf-birthday-banner">
                <div style="display:flex; align-items:center; gap:0.6rem; margin-bottom:0.5rem;">
                    <span class="gf-badge-navy">Birthday Celebration</span>
                </div>
                <h3 style="margin:0 0 0.4rem 0; color:#0F172A; font-size:1.45rem; font-weight:800;">
                    Happy {countdown.turning_age}th Birthday!
                </h3>
                <p style="margin:0; color:#1E3A8A; font-size:0.98rem; line-height:1.55;">
                    Wishing you an inspiring year ahead as you celebrate turning <strong>{countdown.turning_age}</strong> today
                    ({countdown.next_birthday_date.strftime('%B %d, %Y')}).
                </p>
            </div>
            """,
            unsafe_allow_html=True,
        )
    else:
        st.markdown(
            f"""
            <div class="gf-card" style="height:auto;">
                <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.5rem;">
                    <div>
                        <div class="gf-metric-label" style="margin-bottom:0.2rem;">Live Birthday Countdown</div>
                        <div style="font-size:1.05rem; font-weight:700; color:#0F172A;">
                            Turning {countdown.turning_age} on {countdown.next_birthday_date.strftime('%B %d, %Y')}
                        </div>
                    </div>
                    <span class="gf-badge">Updates every second</span>
                </div>
                <div class="gf-countdown-grid">
                    <div class="gf-countdown-box">
                        <div class="gf-countdown-num">{countdown.days:02d}</div>
                        <div class="gf-countdown-unit">Days</div>
                    </div>
                    <div class="gf-countdown-box">
                        <div class="gf-countdown-num">{countdown.hours:02d}</div>
                        <div class="gf-countdown-unit">Hours</div>
                    </div>
                    <div class="gf-countdown-box">
                        <div class="gf-countdown-num">{countdown.minutes:02d}</div>
                        <div class="gf-countdown-unit">Minutes</div>
                    </div>
                    <div class="gf-countdown-box">
                        <div class="gf-countdown-num">{countdown.seconds:02d}</div>
                        <div class="gf-countdown-unit">Seconds</div>
                    </div>
                </div>
            </div>
            """,
            unsafe_allow_html=True,
        )

    if countdown.observance_note:
        st.markdown(
            f'<div class="gf-callout" style="margin-top:0.75rem;">{html.escape(countdown.observance_note)}</div>',
            unsafe_allow_html=True,
        )


def render_dashboard_page() -> None:
    """Render the personalized overview dashboard."""
    dob: Optional[date] = st.session_state.submitted_dob
    if dob is None:
        render_empty_dob_prompt("My Dashboard")
        return

    age = calculate_exact_age(dob)
    gen = detect_generation(dob)
    countdown = calculate_birthday_countdown(dob)

    st.markdown(
        f"""
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:1rem; margin-bottom:1.2rem;">
            <div>
                <span class="gf-badge">Personal Overview</span>
                <h1 class="gf-page-title" style="margin-top:0.45rem;">My Dashboard</h1>
                <p class="gf-page-subtitle" style="margin-bottom:0;">
                    Born <strong>{dob.strftime('%B %d, %Y')}</strong> &middot; Exact age:
                    <strong>{html.escape(format_age_breakdown(age))}</strong>
                </p>
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    c1, c2, c3, c4 = st.columns(4, gap="medium")
    with c1:
        st.markdown(
            render_metric_card(
                "Current Age",
                f"{age.years} yrs",
                f"{age.months} months, {age.days} days",
                "calendar",
            ),
            unsafe_allow_html=True,
        )
    with c2:
        st.markdown(
            render_metric_card(
                "Generation",
                gen.short_name,
                f"{gen.name} ({gen.year_range_label})",
                "layers",
            ),
            unsafe_allow_html=True,
        )
    with c3:
        st.markdown(
            render_metric_card(
                "Total Days Lived",
                f"{age.total_days:,}",
                f"{age.total_completed_months:,} completed months",
                "sun",
            ),
            unsafe_allow_html=True,
        )
    with c4:
        bday_value = "Today!" if countdown.is_birthday_today else countdown.next_birthday_date.strftime("%b %d, %Y")
        bday_sub = (
            f"Turning {countdown.turning_age} today"
            if countdown.is_birthday_today
            else f"Turning {countdown.turning_age} ({countdown.days} days left)"
        )
        st.markdown(
            render_metric_card(
                "Next Birthday",
                bday_value,
                bday_sub,
                "gift",
            ),
            unsafe_allow_html=True,
        )

    st.markdown("<div style='height:0.6rem;'></div>", unsafe_allow_html=True)

    # Live countdown fragment
    render_live_birthday_countdown(dob)

    st.markdown("<div style='height:1.1rem;'></div>", unsafe_allow_html=True)

    col_gen, col_chart = st.columns([1, 1.45], gap="large")
    with col_gen:
        highlights_html = "".join(
            f"<li style='margin-bottom:0.45rem; color:#334155;'>{html.escape(item)}</li>"
            for item in gen.tech_cultural_developments[:3]
        )
        st.markdown(
            f"""
            <div class="gf-card" style="height:auto;">
                <span class="gf-badge">{html.escape(gen.year_range_label)}</span>
                <h3 style="margin:0.7rem 0 0.35rem 0; color:#0F172A; font-size:1.3rem;">
                    {html.escape(gen.name)}
                </h3>
                <p style="color:#475569; font-size:0.93rem; line-height:1.58; margin-bottom:0.85rem;">
                    {html.escape(gen.summary)}
                </p>
                <div style="font-size:0.78rem; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:#1E3A8A; margin-bottom:0.45rem;">
                    Notable Cultural &amp; Tech Context
                </div>
                <ul style="padding-left:1.1rem; margin:0; font-size:0.88rem; line-height:1.45;">
                    {highlights_html}
                </ul>
            </div>
            """,
            unsafe_allow_html=True,
        )
        st.markdown(
            f'<div class="gf-callout" style="margin-top:0.75rem;">{html.escape(GENERATION_BOUNDARY_NOTE)}</div>',
            unsafe_allow_html=True,
        )

    with col_chart:
        fig = build_generation_timeline_chart(
            birth_year=dob.year,
            active_gen_id=None if gen.is_pre_silent else gen.id,
        )
        st.plotly_chart(fig, width="stretch", config={"displayModeBar": False})


@st.fragment(run_every=1)
def render_live_life_metrics(dob: date) -> None:
    """Live-updating metric cards for cumulative life statistics."""
    stats = calculate_life_statistics(dob)

    r1_c1, r1_c2, r1_c3 = st.columns(3, gap="medium")
    with r1_c1:
        st.markdown(
            render_metric_card(
                "Completed Months Lived",
                f"{stats.completed_months:,}",
                "Exact completed calendar months",
                "calendar",
            ),
            unsafe_allow_html=True,
        )
    with r1_c2:
        st.markdown(
            render_metric_card(
                "Total Days Lived",
                f"{stats.total_days:,}",
                f"{stats.total_weeks:,} weeks, {stats.remaining_week_days} days",
                "sun",
            ),
            unsafe_allow_html=True,
        )
    with r1_c3:
        st.markdown(
            render_metric_card(
                "Leap Days Experienced",
                f"{stats.leap_days_experienced:,}",
                "February 29 dates lived through",
                "compass",
            ),
            unsafe_allow_html=True,
        )

    r2_c1, r2_c2, r2_c3 = st.columns(3, gap="medium")
    with r2_c1:
        st.markdown(
            render_metric_card(
                "Approx. Hours Lived",
                f"{stats.approx_hours:,}",
                "Estimated from 00:00 on birth date",
                "clock",
            ),
            unsafe_allow_html=True,
        )
    with r2_c2:
        st.markdown(
            render_metric_card(
                "Approx. Minutes Lived",
                f"{stats.approx_minutes:,}",
                "Updates automatically every second",
                "activity",
            ),
            unsafe_allow_html=True,
        )
    with r2_c3:
        st.markdown(
            render_metric_card(
                "Approx. Seconds Lived",
                f"{stats.approx_seconds:,}",
                f"As of {stats.as_of.strftime('%H:%M:%S')}",
                "timer",
            ),
            unsafe_allow_html=True,
        )


def render_life_statistics_page() -> None:
    """Render detailed life statistics cards and Plotly visualizations."""
    dob: Optional[date] = st.session_state.submitted_dob
    if dob is None:
        render_empty_dob_prompt("Life Statistics")
        return

    age = calculate_exact_age(dob)
    st.markdown(
        f"""
        <span class="gf-badge">Live Time Analytics</span>
        <h1 class="gf-page-title" style="margin-top:0.45rem;">Life Statistics</h1>
        <p class="gf-page-subtitle">
            Cumulative calendar and time-based statistics for <strong>{dob.strftime('%B %d, %Y')}</strong>
            ({html.escape(format_age_breakdown(age))}).
        </p>
        """,
        unsafe_allow_html=True,
    )

    render_live_life_metrics(dob)

    st.markdown(
        f'<div class="gf-callout" style="margin:0.4rem 0 1.25rem 0;">{html.escape(LIFE_STATS_ESTIMATE_NOTE)}</div>',
        unsafe_allow_html=True,
    )

    col_left, col_right = st.columns([1.35, 1], gap="large")
    with col_left:
        st.plotly_chart(
            build_milestone_progress_chart(dob),
            width="stretch",
            config={"displayModeBar": False},
        )
    with col_right:
        st.plotly_chart(
            build_birthday_cycle_chart(dob),
            width="stretch",
            config={"displayModeBar": False},
        )


def render_generation_insights_page() -> None:
    """Render educational generational insights, comparisons, and trends."""
    dob: Optional[date] = st.session_state.submitted_dob
    active_gen = detect_generation(dob) if dob is not None else None
    active_gen_id = active_gen.id if (active_gen and not active_gen.is_pre_silent) else None

    st.markdown(
        """
        <span class="gf-badge">Demographic &amp; Cultural Reference</span>
        <h1 class="gf-page-title" style="margin-top:0.45rem;">Generation Insights</h1>
        <p class="gf-page-subtitle">
            Explore approximate birth-year ranges, historical context, and technological shifts across generations.
        </p>
        """,
        unsafe_allow_html=True,
    )

    st.markdown(
        f'<div class="gf-callout" style="margin-bottom:1.2rem;">'
        f'<strong>Note on Generational Trends:</strong> {html.escape(GENERATION_PERSPECTIVE_DISCLAIMER)} '
        f'{html.escape(GENERATION_BOUNDARY_NOTE)}'
        f"</div>",
        unsafe_allow_html=True,
    )

    col_c1, col_c2 = st.columns([1.15, 1], gap="large")
    with col_c1:
        st.plotly_chart(
            build_generation_timeline_chart(
                birth_year=dob.year if dob else None,
                active_gen_id=active_gen_id,
            ),
            width="stretch",
            config={"displayModeBar": False},
        )
    with col_c2:
        st.plotly_chart(
            build_generation_comparison_chart(active_gen_id=active_gen_id),
            width="stretch",
            config={"displayModeBar": False},
        )

    st.markdown(
        '<div class="gf-section-title" style="margin-top:0.5rem;">Generation Range Comparison</div>',
        unsafe_allow_html=True,
    )
    comparison_df = get_generation_comparison_table()
    st.dataframe(comparison_df, width="stretch", hide_index=True)

    st.markdown(
        '<div class="gf-section-title" style="margin-top:1.1rem;">Detailed Generational Profiles</div>',
        unsafe_allow_html=True,
    )

    for gen in get_all_generation_insights():
        is_user_gen = active_gen_id == gen["id"]
        card_cls = "gf-gen-card gf-gen-card-active" if is_user_gen else "gf-gen-card"
        user_badge = (
            '<span class="gf-badge-navy" style="margin-left:0.5rem;">Your Generation</span>'
            if is_user_gen
            else ""
        )

        chars_html = "".join(
            f"<li style='margin-bottom:0.35rem;'>{html.escape(c)}</li>"
            for c in gen["characteristics"]
        )
        tech_html = "".join(
            f"<li style='margin-bottom:0.35rem;'>{html.escape(t)}</li>"
            for t in gen["tech_cultural_developments"]
        )

        st.markdown(
            f"""
            <div class="{card_cls}">
                <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom:0.5rem;">
                    <div style="display:flex; align-items:center; flex-wrap:wrap;">
                        <h3 style="margin:0; font-size:1.18rem; color:#0F172A; font-weight:700;">
                            {html.escape(gen['name'])}
                        </h3>
                        {user_badge}
                    </div>
                    <span class="gf-badge">{html.escape(gen['year_range_label'])}</span>
                </div>
                <p style="color:#475569; font-size:0.93rem; line-height:1.55; margin-bottom:0.9rem;">
                    {html.escape(gen['summary'])}
                </p>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(250px, 1fr)); gap:1rem;">
                    <div>
                        <div style="font-size:0.78rem; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:#1E3A8A; margin-bottom:0.4rem;">
                            Commonly Associated Trends
                        </div>
                        <ul style="margin:0; padding-left:1.15rem; color:#334155; font-size:0.88rem; line-height:1.5;">
                            {chars_html}
                        </ul>
                    </div>
                    <div>
                        <div style="font-size:0.78rem; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:#1E3A8A; margin-bottom:0.4rem;">
                            Key Tech &amp; Cultural Developments
                        </div>
                        <ul style="margin:0; padding-left:1.15rem; color:#334155; font-size:0.88rem; line-height:1.5;">
                            {tech_html}
                        </ul>
                    </div>
                </div>
            </div>
            """,
            unsafe_allow_html=True,
        )


def render_about_page() -> None:
    """Render documentation about GenFinder's methodology and architecture."""
    st.markdown(
        """
        <span class="gf-badge">Methodology &amp; Architecture</span>
        <h1 class="gf-page-title" style="margin-top:0.45rem;">About GenFinder</h1>
        <p class="gf-page-subtitle">
            A transparent, rule-based age analytics and generational discovery dashboard built with Python and Streamlit.
        </p>
        """,
        unsafe_allow_html=True,
    )

    c1, c2 = st.columns(2, gap="large")
    with c1:
        st.markdown(
            """
            <div class="gf-card" style="height:auto;">
                <h3 style="margin:0 0 0.5rem 0; font-size:1.1rem; color:#0F172A;">Calculation Methodology</h3>
                <ul style="margin:0; padding-left:1.15rem; color:#334155; font-size:0.9rem; line-height:1.6;">
                    <li><strong>Calendar-Accurate Age:</strong> Uses true calendar-month anchoring rather than dividing total days by 365, handling 28-, 29-, 30-, and 31-day months accurately.</li>
                    <li><strong>Sub-Day Estimates:</strong> Hours, minutes, and seconds lived are estimated starting from <code>00:00:00</code> (midnight) on the submitted birth date.</li>
                    <li><strong>February 29 Birthdays:</strong> Leap-day birthdays are safely observed on February 28 in non-leap years, while also tracking the next true February 29 birthday.</li>
                    <li><strong>Deterministic Rules:</strong> All age, generation, and countdown metrics are rule-based calculations with zero black-box assumptions.</li>
                </ul>
            </div>
            """,
            unsafe_allow_html=True,
        )
    with c2:
        st.markdown(
            f"""
            <div class="gf-card" style="height:auto;">
                <h3 style="margin:0 0 0.5rem 0; font-size:1.1rem; color:#0F172A;">Generation Classifications</h3>
                <p style="color:#475569; font-size:0.9rem; line-height:1.55; margin-bottom:0.65rem;">
                    {html.escape(GENERATION_BOUNDARY_NOTE)}
                </p>
                <ul style="margin:0; padding-left:1.15rem; color:#334155; font-size:0.9rem; line-height:1.55;">
                    <li><strong>Silent Generation:</strong> 1928–1945</li>
                    <li><strong>Baby Boomers:</strong> 1946–1964</li>
                    <li><strong>Generation X:</strong> 1965–1980</li>
                    <li><strong>Millennials:</strong> 1981–1996</li>
                    <li><strong>Generation Z:</strong> 1997–2012</li>
                    <li><strong>Generation Alpha:</strong> 2013–2024</li>
                    <li><strong>Generation Beta:</strong> 2025 onwards</li>
                </ul>
            </div>
            """,
            unsafe_allow_html=True,
        )

    st.markdown("<div style='height:1rem;'></div>", unsafe_allow_html=True)
    st.markdown(
        """
        <div class="gf-card-muted">
            <div style="font-weight:700; color:#0F172A; font-size:0.98rem; margin-bottom:0.35rem;">
                Technology Stack &amp; Modular Design
            </div>
            <p style="color:#475569; font-size:0.9rem; line-height:1.55; margin:0;">
                GenFinder separates domain logic into dedicated Python modules (<code>age_calculator.py</code>,
                <code>generation_detector.py</code>, <code>life_statistics.py</code>, <code>birthday_countdown.py</code>,
                and <code>generation_insights.py</code>) paired with a responsive Streamlit UI, Plotly visualizations,
                and a clean navy-and-white CSS theme.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )


def main() -> None:
    """Application entry point."""
    st.set_page_config(
        page_title="GenFinder — Age & Generation Insights",
        page_icon="🧭",
        layout="wide",
        initial_sidebar_state="expanded",
    )
    load_css()
    init_session_state()
    render_sidebar()

    page = st.session_state.nav_page
    if page == "Home":
        render_home_page()
    elif page == "My Dashboard":
        render_dashboard_page()
    elif page == "Life Statistics":
        render_life_statistics_page()
    elif page == "Generation Insights":
        render_generation_insights_page()
    elif page == "About GenFinder":
        render_about_page()


if __name__ == "__main__":
    main()
