<!--
=============================================================================
AVIATION SAFETY WEBAPP - Data Sources & Methodology
=============================================================================

FILE PATH:    docs/methodology/data-sources.md
VERSION:      A2.1
CREATED:      2026-05-02

OBJECTIVE:
Documents all data sources, collection methodology, and processing
pipeline for the aviation accident dataset.

=============================================================================
-->

# 📊 Data Sources & Methodology

## Primary Sources

| Source | Data Provided | Coverage |
|--------|--------------|----------|
| **NTSB** (National Transportation Safety Board) | US accident investigations | 1975-2025 |
| **ICAO** (International Civil Aviation Organization) | Global safety statistics | 1975-2025 |
| **Aviation Safety Network** | Accident database | 1943-present |
| **IATA** (International Air Transport Association) | Passenger statistics | 1975-2025 |
| **BEA** (Bureau d'Enquêtes et d'Analyses) | European investigations | 1975-2025 |

## Data Processing Pipeline

Raw CSV → CSV Parser → Validator → Enricher → Transformer → Visualization
↓
Supabase DB


### 1. Raw CSV (`data/raw/`)
- Original data from sources
- Minimal cleaning
- Source format preserved

### 2. Processed JSON (`data/processed/`)
- Cleaned and typed
- Reform linkages added
- Computed fields calculated

### 3. Validated (`data/validated/`)
- Gemini-reviewed anomalies
- Quality scores assigned
- Fix recommendations

## Data Quality

- **Completeness:** 95% for major accidents
- **Accuracy:** Cross-referenced across 3+ sources
- **Coverage:** All fatal commercial accidents 1975-2025