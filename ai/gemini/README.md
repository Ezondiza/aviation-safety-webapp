=============================================================================
AVIATION SAFETY WEBAPP - Gemini Integration Guide
=============================================================================

FILE PATH:    ai/gemini/README.md
VERSION:      A2.1
CREATED:      2026-05-02

OBJECTIVE:
Guide for using Google Gemini 3.1 Pro for narrative generation and
data analysis within the Aviation Safety WebApp.

=============================================================================
-->

# 🧠 Google Gemini 3.1 Pro

## Setup

1. Get API key from [Google AI Studio](https://aistudio.google.com/apikey)
2. Add to `.env.local`: `GEMINI_API_KEY=AIza...`

## Capabilities Used

- **1M token context window** - Analyze entire 50-year dataset at once
- **Narrative generation** - Decade stories, accident reports
- **Pattern detection** - Find non-obvious correlations
- **Data validation** - Flag anomalies and inconsistencies

## Prompt Templates

Located in `ai/gemini/prompts/`:

| Prompt File | Purpose |
|-------------|---------|
| `safety-narratives/decade-analysis.txt` | Generate decade-by-decade stories |
| `safety-narratives/reform-impact.txt` | Analyze reform effectiveness |
| `data-analysis/pattern-detection.txt` | Find hidden patterns |
| `data-analysis/anomaly-flagging.txt` | Identify data quality issues |
| `content-generation/dashboard-commentary.txt` | Real-time dashboard insights |

## Example Usage

```typescript
import { generateDecadeNarrative } from '@/lib/ai/gemini-client';

const narrative = await generateDecadeNarrative(
  1980,
  accidentData,
  reformData
);
