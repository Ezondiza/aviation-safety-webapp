<!--
=============================================================================
AVIATION SAFETY WEBAPP - Project README
=============================================================================

FILE PATH:    README.md
VERSION:      A2.1
CREATED:      2026-05-02
LAST UPDATED: 2026-05-02

OBJECTIVE:
Main project documentation and setup guide for the Aviation Safety WebApp.

=============================================================================
-->

# ✈️ Aviation Safety WebApp

**Interactive educational dashboard showing 50 years of aviation safety evolution (1975–2025)**

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-green)](https://supabase.com/)
[![Gemini](https://img.shields.io/badge/AI-Gemini%203.1%20Pro-purple)](https://ai.google.dev/)
[![DeepSeek](https://img.shields.io/badge/AI-DeepSeek-orange)](https://deepseek.com/)

---

## 📖 The Story

Every major aviation accident has driven meaningful safety improvements. This application visually demonstrates how commercial aviation became the safest form of transportation—even as passenger numbers exploded from 250 million to over 2.5 billion annually.

**Key message:** Tragic accidents → Safety reforms → Dramatic improvement

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ installed
- **Supabase** account (free tier works)
- **Gemini API key** (for AI features)
- **DeepSeek API key** (optional, for code generation)

### Setup

```bash
# 1. Clone and enter project
git clone <your-repo-url>
cd aviation-safety-webapp

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your actual API keys

# 4. Push database schema to Supabase
npx supabase db push

# 5. Seed the database
npx supabase db push data/supabase/seeds/seed_accidents.sql
npx supabase db push data/supabase/seeds/seed_reforms.sql

# 6. Start development server
npm run dev


aviation-safety-webapp/
├── src/
│   ├── app/              # Next.js 14 App Router
│   ├── components/       # React components
│   ├── lib/              # Business logic
│   │   ├── ai/           # Gemini + DeepSeek clients
│   │   ├── database/     # Supabase queries
│   │   ├── data-processing/  # Data pipeline
│   │   ├── hooks/        # React hooks
│   │   └── utils/        # Utilities
│   └── store/            # Zustand state management
├── ai/                   # AI prompts and templates
├── content/              # Generated narratives
├── data/                 # Raw & processed data
├── supabase/             # Edge functions
├── docs/                 # Documentation
└── tests/                # Test suites

AI Strategy (Dual Model)
Task	Model	Why
Safety narratives	Gemini 3.1 Pro	Superior writing, 1M context
Data analysis	Gemini 3.1 Pro	Pattern recognition, reasoning
Code generation	DeepSeek	Optimized TypeScript/SQL
Query optimization	DeepSeek	PostgreSQL expertise
🎯 Key Features
📊 Interactive Dashboard
50-year accident timeline with D3.js

3D globe visualization with Three.js

Passenger growth vs. fatality rate scatter plots

Decade-by-decade safety improvement metrics

📖 AI-Powered Stories
Gemini-generated narratives for each decade

Interactive accident investigation stories

Before/after reform impact comparisons

Real-time AI commentary on dashboard views

🎮 Educational Simulations
Accident Investigator: Solve historical accidents

Reform Architect: Design safety reforms within budget

What-If Scenarios: Explore alternative safety outcomes

🔍 Smart Search
Full-text search across all accident reports

Semantic search using AI embeddings

"Find Similar Accidents" by description similarity

📦 Tech Stack
Category	Technology
Framework	Next.js 14 (App Router)
Language	TypeScript (strict)
Database	Supabase (PostgreSQL)
AI (Narrative)	Google Gemini 3.1 Pro
AI (Code)	DeepSeek
Visualization	D3.js, Three.js
Animation	Framer Motion
State	Zustand
Styling	Tailwind CSS
Testing	Vitest, Playwright
Deployment	Cloudflare Pages
📚 Documentation
Architecture Decisions

Data Sources & Methodology

Safety Evolution Timeline

AI Integration Guide

🧪 Testing
bash
# Run unit tests
npm run test

# Run E2E tests
npm run test:e2e

# Run with coverage
npm run test:coverage
🌍 Deployment
Cloudflare Pages
bash
# Build
npm run build

# Deploy
npx wrangler pages deploy .next
Supabase Edge Functions
bash
# Deploy all functions
supabase functions deploy generate-report
supabase functions deploy ai-analysis
supabase functions deploy validate-data
supabase functions deploy semantic-search
📄 License
MIT - See LICENSE file

🙏 Acknowledgments
Data: NTSB, ICAO, Aviation Safety Network

AI: Google Gemini, DeepSeek

Inspiration: Every aviation safety professional who turned tragedy into progress

Built with ❤️ for aviation safety education
