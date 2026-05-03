<!--
=============================================================================
AVIATION SAFETY WEBAPP - Database Decision Document
=============================================================================

FILE PATH:    docs/architecture/database-decision.md
VERSION:      A2.1
CREATED:      2026-05-02

OBJECTIVE:
Documents the decision to use Supabase (PostgreSQL) over Firebase,
with technical justification and migration strategy.

=============================================================================
-->

# 🗄️ Database Decision: Supabase (PostgreSQL)

## Decision

**Supabase** selected over Firebase with **95% confidence**.

## Why Supabase Wins

| Factor | Supabase | Firebase |
|--------|----------|----------|
| Data model | Relational (matches accidents↔reforms) | Document (denormalization required) |
| Query complexity | JOINs, window functions, aggregations | Multiple reads + client merge |
| Analytics | Built-in PostgreSQL analytics | Requires BigQuery export |
| Vector search | pgvector built-in | Separate Pinecone/Weaviate |
| Cost at scale | ~$25-75/month | ~$200-500/month |
| Open source | Yes | No |

## Key Queries Only Possible in SQL

```sql
-- Decade-over-decade improvement with window functions
SELECT decade, 
       fatalities_per_million,
       LAG(fatalities_per_million) OVER (ORDER BY decade) as prev_rate,
       ROUND(((prev_rate - fatalities_per_million) / prev_rate) * 100, 1) as improvement_pct
FROM safety_trends;

-- Reform impact: find accidents before/after reform implementation
SELECT r.name, 
       COUNT(CASE WHEN a.date < r.year_implemented THEN 1 END) as before_count,
       COUNT(CASE WHEN a.date >= r.year_implemented THEN 1 END) as after_count
FROM safety_reforms r
JOIN accident_reforms ar ON r.reform_id = ar.reform_id
JOIN accidents a ON ar.accident_id = a.id
GROUP BY r.name;
```

## Schema Design

See `data/supabase/migrations/001_initial_schema.sql` for full schema.