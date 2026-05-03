<!--
=============================================================================
AVIATION SAFETY WEBAPP - Final Project Structure
=============================================================================

FILE PATH:    docs/architecture/final-structure.md
VERSION:      A2.1
CREATED:      2026-05-02

OBJECTIVE:
Complete directory structure reference for the project.

=============================================================================
-->

# 📁 Project Structure

```
aviation-safety-webapp/
│
├── ai/                        # AI resources (dual model)
│   ├── gemini/                # Gemini prompts & outputs
│   ├── deepseek/              # DeepSeek code patterns
│   └── collaboration/         # Joint workflows
│
├── content/                   # Generated educational content
│   ├── narratives/            # Decade stories
│   ├── stories/               # Individual accident stories
│   └── analysis/              # Analytical content
│
├── data/                      # Data pipeline
│   ├── raw/                   # Unprocessed CSV
│   ├── processed/             # Cleaned JSON
│   ├── validated/             # AI-validated data
│   └── supabase/              # DB migrations & seeds
│
├── docs/                      # Documentation
│   ├── architecture/          # Technical decisions
│   ├── methodology/           # Data methodology
│   └── content/               # Content docs
│
├── public/                    # Static assets
│   └── images/
│
├── scripts/                   # Utility scripts
│
├── src/                       # Application source
│   ├── app/                   # Next.js 14 App Router
│   │   ├── (routes)/          # Page routes
│   │   ├── api/               # API endpoints
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Landing page
│   ├── components/            # React components
│   │   ├── ui/                # Primitives
│   │   ├── charts/            # D3.js visualizations
│   │   ├── interactive/       # 3D & complex
│   │   ├── stories/           # Narrative
│   │   ├── simulation/        # Games
│   │   ├── ai/                # AI integration
│   │   └── layout/            # Layout
│   ├── lib/                   # Business logic
│   │   ├── ai/                # AI clients
│   │   ├── database/          # Supabase queries
│   │   ├── data-processing/   # Pipeline
│   │   ├── hooks/             # React hooks
│   │   └── utils/             # Utilities
│   └── store/                 # Zustand state
│
├── supabase/                  # Edge functions
│   └── functions/
│
└── tests/                     # Test suites
    ├── unit/
    ├── integration/
    └── e2e/
```