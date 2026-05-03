<!--
=============================================================================
AVIATION SAFETY WEBAPP - Safety Metrics Definitions
=============================================================================

FILE PATH:    docs/methodology/safety-metrics.md
VERSION:      A2.1
CREATED:      2026-05-02

OBJECTIVE:
Defines all safety metrics used in the dashboard with formulas
and interpretation guides.

=============================================================================
-->

# 📐 Safety Metrics

## Core Metrics

### Fatalities per Million Flights

- **Interpretation:** Lower is better
- **1975 baseline:** ~138 per million
- **2025 current:** ~2 per million
- **Improvement:** 98.5% reduction

### Estimated Lives Saved

ives_saved = prevented_accidents × average_fatalities_per_accident

- Based on before/after reform accident rates
- Adjusted for passenger growth
- Conservative estimates used

### Safety Score (0-100)

score = fatality_rate_score(50%) + accident_rate_score(30%) + reform_bonus(20%)

- **A+ (95-100):** World-class safety
- **A (85-94):** Excellent
- **B (70-84):** Good
- **C (50-69):** Moderate concerns
- **D (30-49):** Significant issues
- **F (<30):** Critical failures

## Trend Calculations

### Decade Improvement

improvement_pct = ((previous_rate - current_rate) / previous_rate) × 100


### Moving Average (3-year window)

ma(t) = (value(t-1) + value(t) + value(t+1)) / 3

