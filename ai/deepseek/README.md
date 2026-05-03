==================================================================
AVIATION SAFETY WEBAPP - DeepSeek Integration Guide
=============================================================================

FILE PATH:    ai/deepseek/README.md
VERSION:      A2.1
CREATED:      2026-05-02

OBJECTIVE:
Guide for using DeepSeek for code generation and optimization.

=============================================================================
-->

# 🔧 DeepSeek (Code Generation)

## Setup

1. Get API key from [DeepSeek Platform](https://platform.deepseek.com/api_keys)
2. Add to `.env.local`: `DEEPSEEK_API_KEY=sk-...`

## Capabilities Used

- **React component generation** - TypeScript, Tailwind, Framer Motion
- **SQL optimization** - PostgreSQL query tuning
- **Test generation** - Vitest unit and integration tests
- **Type generation** - TypeScript interfaces from JSON data

## Code Templates

Located in `ai/deepseek/code-generation/`:

| Template File | Purpose |
|---------------|---------|
| `frontend/react-components.md` | Component patterns |
| `frontend/d3-visualizations.md` | Chart generation |
| `backend/supabase-queries.md` | Query optimization |
| `infrastructure/testing-patterns.md` | Test generation |