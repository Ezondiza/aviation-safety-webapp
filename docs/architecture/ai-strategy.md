<!--
=============================================================================
AVIATION SAFETY WEBAPP - AI Strategy Document
=============================================================================

FILE PATH:    docs/architecture/ai-strategy.md
VERSION:      A2.1
CREATED:      2026-05-02

OBJECTIVE:
Comprehensive AI strategy document explaining model selection,
task routing, and integration architecture.

=============================================================================
-->

# 🤖 AI Strategy

## Model Selection Rationale

### Why Two Models?

No single AI model excels at everything. By using **Gemini 3.1 Pro** for narrative/analysis and **DeepSeek** for code generation, we optimize for both quality and speed.

### Task Routing

```typescript
// src/lib/ai/orchestrator.ts

function selectModel(task: AITask): 'gemini' | 'deepseek' {
  switch (task.type) {
    case 'narrative':    return 'gemini';   // Better writing
    case 'analysis':     return 'gemini';   // Larger context
    case 'code':         return 'deepseek'; // Better code
    case 'validation':   return 'gemini';   // Better reasoning
    default:             return 'gemini';
  }
}
```

## Gemini 3.1 Pro Responsibilities

| Feature | Description |
|---------|-------------|
| Decade narratives | 300-word educational stories per decade |
| Accident analysis | NTSB-style investigation reports |
| Reform impacts | Lives-saved calculations and narratives |
| Data validation | Anomaly detection and quality scoring |
| Dashboard commentary | Real-time contextual insights |
| Simulation evaluation | Score investigation/reform simulations |

## DeepSeek Responsibilities

| Feature | Description |
|---------|-------------|
| Component code | React components with TypeScript |
| SQL queries | Optimized PostgreSQL for Supabase |
| D3 visualizations | Complex interactive charts |
| Test generation | Unit and E2E test files |
| Schema design | Database migrations |
| Type generation | TypeScript interfaces from data |

## Cost Optimization

- **Caching**: AI responses cached with TTL-based expiration
- **Batching**: Multiple queries combined when possible
- **Fallbacks**: Template-based responses when API unavailable
- **Streaming**: Progressive loading for better UX