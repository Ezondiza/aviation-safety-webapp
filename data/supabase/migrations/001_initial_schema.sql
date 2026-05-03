-- =============================================================================
-- AVIATION SAFETY WEBAPP - Initial Database Schema
-- =============================================================================
-- 
-- FILE PATH:    data/supabase/migrations/001_initial_schema.sql
-- VERSION:      A2.1
-- CREATED:      2026-05-02
-- LAST UPDATED: 2026-05-02
-- 
-- OBJECTIVE:
-- Complete PostgreSQL schema for the Aviation Safety WebApp. Creates all
-- tables, indexes, views, functions, and triggers needed for storing
-- accident data, safety reforms, passenger statistics, and AI-generated
-- content. Optimized for Supabase with RLS policies.
-- 
-- DEPENDENCIES:
-- - PostgreSQL 15+
-- - PostGIS extension (for geospatial queries)
-- - pgvector extension (for AI semantic search)
-- 
-- USAGE:
--   supabase db push
--   or
--   psql -h <host> -U <user> -d <db> -f this_file.sql
-- 
-- =============================================================================

-- ============================================================================
-- EXTENSIONS
-- ============================================================================

-- Geospatial support for accident location queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Vector similarity search for AI-powered semantic search
CREATE EXTENSION IF NOT EXISTS pgvector;

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE accident_category AS ENUM (
  'CFIT',
  'midair',
  'mechanical',
  'weather',
  'human_error',
  'fire',
  'terrorism',
  'shootdown',
  'unknown'
);

CREATE TYPE flight_phase AS ENUM (
  'takeoff',
  'climb',
  'cruise',
  'descent',
  'approach',
  'landing',
  'ground'
);

CREATE TYPE reform_category AS ENUM (
  'technology',
  'procedure',
  'training',
  'regulation'
);

CREATE TYPE causal_relationship AS ENUM (
  'direct',
  'contributing',
  'influenced'
);

CREATE TYPE report_type AS ENUM (
  'preliminary',
  'final',
  'summary'
);

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- ─── Accidents Table ────────────────────────────────────

CREATE TABLE accidents (
  id TEXT PRIMARY KEY,
  date DATE NOT NULL,
  decade INTEGER GENERATED ALWAYS AS ((EXTRACT(YEAR FROM date)::INTEGER / 10) * 10) STORED,
  
  -- Location
  location_name TEXT NOT NULL,
  location GEOGRAPHY(POINT),
  airport TEXT,
  region TEXT NOT NULL,
  
  -- Primary Aircraft
  aircraft_type TEXT NOT NULL,
  registration TEXT,
  operator TEXT NOT NULL,
  flight_number TEXT NOT NULL,
  msn TEXT,
  delivery_year INTEGER,
  
  -- Second Aircraft (for mid-air collisions)
  second_aircraft_type TEXT,
  second_registration TEXT,
  second_operator TEXT,
  second_flight_number TEXT,
  
  -- Fatalities
  total_fatalities INTEGER NOT NULL DEFAULT 0,
  crew_fatalities INTEGER,
  passenger_fatalities INTEGER,
  survivors INTEGER,
  ground_fatalities INTEGER DEFAULT 0,
  
  -- Accident Details
  phase flight_phase,
  category accident_category NOT NULL,
  subcategory TEXT,
  description TEXT NOT NULL,
  primary_factors TEXT[] DEFAULT '{}',
  weather_conditions TEXT,
  
  -- Investigation
  investigation_agency TEXT,
  investigation_year INTEGER,
  key_findings TEXT[] DEFAULT '{}',
  report_url TEXT,
  
  -- Metadata
  historical_significance INTEGER DEFAULT 5 CHECK (historical_significance BETWEEN 1 AND 10),
  type TEXT,
  fatal_accident_rate DOUBLE PRECISION,
  
  -- AI Embedding (for semantic search)
  embedding VECTOR(1536),
  
  -- Full-text search vector
  search_vector TSVECTOR GENERATED ALWAYS AS (
    to_tsvector('english', 
      coalesce(description, '') || ' ' ||
      coalesce(aircraft_type, '') || ' ' ||
      coalesce(operator, '') || ' ' ||
      coalesce(flight_number, '') || ' ' ||
      coalesce(location_name, '') || ' ' ||
      coalesce(array_to_string(primary_factors, ' '), '')
    )
  ) STORED,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Safety Reforms Table ────────────────────────────────

CREATE TABLE safety_reforms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reform_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  year_implemented INTEGER NOT NULL,
  regulatory_body TEXT NOT NULL,
  estimated_lives_saved INTEGER DEFAULT 0,
  category reform_category NOT NULL,
  adoption_timeline JSONB DEFAULT '[]',
  note TEXT,
  
  -- AI Embedding for semantic search
  embedding VECTOR(1536),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Accident-Reforms Junction Table ─────────────────────

CREATE TABLE accident_reforms (
  accident_id TEXT REFERENCES accidents(id) ON DELETE CASCADE,
  reform_id TEXT REFERENCES safety_reforms(reform_id) ON DELETE CASCADE,
  causal_relationship causal_relationship DEFAULT 'direct',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  PRIMARY KEY (accident_id, reform_id)
);

-- ─── Passenger Statistics Table ──────────────────────────

CREATE TABLE passenger_stats (
  year INTEGER PRIMARY KEY,
  total_passengers BIGINT NOT NULL,
  total_flights BIGINT NOT NULL,
  fatalities INTEGER NOT NULL DEFAULT 0,
  fatal_accidents INTEGER NOT NULL DEFAULT 0,
  
  -- Computed safety metrics
  fatalities_per_million_flights DOUBLE PRECISION GENERATED ALWAYS AS (
    CASE WHEN total_flights > 0 
    THEN (fatalities::DOUBLE PRECISION / total_flights) * 1000000 
    ELSE NULL END
  ) STORED,
  
  fatal_accidents_per_million_flights DOUBLE PRECISION GENERATED ALWAYS AS (
    CASE WHEN total_flights > 0 
    THEN (fatal_accidents::DOUBLE PRECISION / total_flights) * 1000000 
    ELSE NULL END
  ) STORED,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- AI & ANALYTICS TABLES
-- ============================================================================

-- ─── Generated Reports Table ─────────────────────────────

CREATE TABLE generated_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  accident_id TEXT REFERENCES accidents(id) ON DELETE CASCADE,
  report_type report_type NOT NULL,
  format TEXT DEFAULT 'markdown',
  content TEXT,
  ai_generated BOOLEAN DEFAULT false,
  prompt_used TEXT,
  tokens_used INTEGER,
  generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── AI Analysis Results Table ───────────────────────────

CREATE TABLE ai_analysis_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_type TEXT NOT NULL,
  filters JSONB DEFAULT '{}',
  result JSONB NOT NULL,
  data_points INTEGER,
  tokens_used INTEGER,
  generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── User Interaction Log ────────────────────────────────

CREATE TABLE user_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  event_data JSONB DEFAULT '{}',
  user_id TEXT,
  session_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================

-- Accident indexes
CREATE INDEX idx_accidents_date ON accidents(date);
CREATE INDEX idx_accidents_decade ON accidents(decade);
CREATE INDEX idx_accidents_category ON accidents(category);
CREATE INDEX idx_accidents_region ON accidents(region);
CREATE INDEX idx_accidents_operator ON accidents(operator);
CREATE INDEX idx_accidents_fatalities ON accidents(total_fatalities);
CREATE INDEX idx_accidents_significance ON accidents(historical_significance);
CREATE INDEX idx_accidents_location ON accidents USING GIST(location);
CREATE INDEX idx_accidents_search ON accidents USING GIN(search_vector);
CREATE INDEX idx_accidents_embedding ON accidents USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Reform indexes
CREATE INDEX idx_reforms_year ON safety_reforms(year_implemented);
CREATE INDEX idx_reforms_category ON safety_reforms(category);
CREATE INDEX idx_reforms_lives_saved ON safety_reforms(estimated_lives_saved);

-- Junction table indexes
CREATE INDEX idx_accident_reforms_accident ON accident_reforms(accident_id);
CREATE INDEX idx_accident_reforms_reform ON accident_reforms(reform_id);

-- Reports indexes
CREATE INDEX idx_reports_accident ON generated_reports(accident_id);
CREATE INDEX idx_reports_generated_at ON generated_reports(generated_at);

-- Interaction indexes
CREATE INDEX idx_interactions_event ON user_interactions(event_type);
CREATE INDEX idx_interactions_created ON user_interactions(created_at);

-- ============================================================================
-- VIEWS
-- ============================================================================

-- ─── Safety Trends View ──────────────────────────────────

CREATE VIEW safety_trends AS
SELECT 
  decade,
  COUNT(*) AS total_accidents,
  SUM(total_fatalities) AS total_fatalities,
  COALESCE(
    (SELECT SUM(total_passengers) 
     FROM passenger_stats ps 
     WHERE ps.year >= a.decade AND ps.year < a.decade + 10),
    0
  ) AS total_passengers,
  CASE 
    WHEN (SELECT SUM(total_passengers) FROM passenger_stats ps WHERE ps.year >= a.decade AND ps.year < a.decade + 10) > 0
    THEN ROUND((SUM(total_fatalities)::NUMERIC / 
      (SELECT SUM(total_passengers) FROM passenger_stats ps WHERE ps.year >= a.decade AND ps.year < a.decade + 10)) * 1000000, 2)
    ELSE NULL
  END AS fatalities_per_million,
  CASE 
    WHEN (SELECT SUM(total_flights) FROM passenger_stats ps WHERE ps.year >= a.decade AND ps.year < a.decade + 10) > 0
    THEN ROUND((COUNT(*)::NUMERIC / 
      (SELECT SUM(total_flights) FROM passenger_stats ps WHERE ps.year >= a.decade AND ps.year < a.decade + 10)) * 1000000, 2)
    ELSE NULL
  END AS accidents_per_million,
  0 AS improvement_pct
FROM accidents a
GROUP BY decade
ORDER BY decade;

-- ─── Category Summary View ───────────────────────────────

CREATE VIEW category_summary AS
SELECT 
  category::TEXT,
  COUNT(*) AS total_accidents,
  SUM(total_fatalities) AS total_fatalities,
  MODE() WITHIN GROUP (ORDER BY phase::TEXT) AS most_common_phase,
  ROUND(AVG(historical_significance), 1) AS avg_significance,
  MIN(date) AS first_recorded,
  MAX(date) AS last_recorded,
  COUNT(*) FILTER (WHERE decade = 1970) AS count_1970s,
  COUNT(*) FILTER (WHERE decade = 2020) AS count_2020s
FROM accidents
GROUP BY category
ORDER BY total_accidents DESC;

-- ─── Reform Effectiveness View ───────────────────────────

CREATE VIEW reform_effectiveness AS
SELECT 
  sr.reform_id,
  sr.name,
  sr.category,
  sr.year_implemented,
  sr.estimated_lives_saved,
  COUNT(ar.accident_id) AS linked_accidents,
  AVG(a.total_fatalities) AS avg_accident_fatalities
FROM safety_reforms sr
LEFT JOIN accident_reforms ar ON sr.reform_id = ar.reform_id
LEFT JOIN accidents a ON ar.accident_id = a.id
GROUP BY sr.reform_id, sr.name, sr.category, sr.year_implemented, sr.estimated_lives_saved
ORDER BY sr.estimated_lives_saved DESC;

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- ─── Match Accidents by Vector Similarity ────────────────

CREATE OR REPLACE FUNCTION match_accidents(
  query_embedding VECTOR(1536),
  match_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 10
)
RETURNS TABLE (
  id TEXT,
  date DATE,
  operator TEXT,
  flight_number TEXT,
  description TEXT,
  category TEXT,
  phase TEXT,
  location_name TEXT,
  total_fatalities INTEGER,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    a.id,
    a.date,
    a.operator,
    a.flight_number,
    a.description,
    a.category::TEXT,
    a.phase::TEXT,
    a.location_name,
    a.total_fatalities,
    1 - (a.embedding <=> query_embedding) AS similarity
  FROM accidents a
  WHERE a.embedding IS NOT NULL
    AND 1 - (a.embedding <=> query_embedding) > match_threshold
  ORDER BY a.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- ─── Match Reforms by Vector Similarity ──────────────────

CREATE OR REPLACE FUNCTION match_reforms(
  query_embedding VECTOR(1536),
  match_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 10
)
RETURNS TABLE (
  reform_id TEXT,
  name TEXT,
  description TEXT,
  category TEXT,
  estimated_lives_saved INTEGER,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    sr.reform_id,
    sr.name,
    sr.description,
    sr.category::TEXT,
    sr.estimated_lives_saved,
    1 - (sr.embedding <=> query_embedding) AS similarity
  FROM safety_reforms sr
  WHERE sr.embedding IS NOT NULL
    AND 1 - (sr.embedding <=> query_embedding) > match_threshold
  ORDER BY sr.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- ─── Full-Text Search Accidents ──────────────────────────

CREATE OR REPLACE FUNCTION search_accidents_fts(
  search_query TEXT,
  max_results INT DEFAULT 20
)
RETURNS TABLE (
  id TEXT,
  date DATE,
  operator TEXT,
  flight_number TEXT,
  description TEXT,
  total_fatalities INTEGER,
  rank REAL
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    a.id,
    a.date,
    a.operator,
    a.flight_number,
    a.description,
    a.total_fatalities,
    ts_rank(a.search_vector, query) AS rank
  FROM accidents a,
       to_tsquery('english', regexp_replace(search_query, '\s+', ' & ', 'g')) query
  WHERE a.search_vector @@ query
  ORDER BY rank DESC
  LIMIT max_results;
END;
$$;

-- ─── Get Dashboard Summary ───────────────────────────────

CREATE OR REPLACE FUNCTION get_dashboard_summary()
RETURNS JSONB
LANGUAGE plpgsql
AS $$
DECLARE
  total_accidents INTEGER;
  total_fatalities INTEGER;
  total_reforms INTEGER;
  total_lives_saved INTEGER;
  overall_improvement NUMERIC;
  current_rate NUMERIC;
  original_rate NUMERIC;
BEGIN
  SELECT COUNT(*) INTO total_accidents FROM accidents;
  
  SELECT COALESCE(SUM(total_fatalities), 0) INTO total_fatalities FROM accidents;
  
  SELECT COUNT(*) INTO total_reforms FROM safety_reforms;
  
  SELECT COALESCE(SUM(estimated_lives_saved), 0) INTO total_lives_saved FROM safety_reforms;
  
  SELECT fatalities_per_million INTO current_rate 
  FROM passenger_stats 
  ORDER BY year DESC LIMIT 1;
  
  SELECT fatalities_per_million INTO original_rate 
  FROM passenger_stats 
  WHERE year BETWEEN 1975 AND 1980 
  ORDER BY year LIMIT 1;
  
  IF original_rate > 0 THEN
    overall_improvement := ROUND(((original_rate - current_rate) / original_rate) * 100);
  ELSE
    overall_improvement := 0;
  END IF;
  
  RETURN jsonb_build_object(
    'totalAccidents', total_accidents,
    'totalFatalities', total_fatalities,
    'totalReforms', total_reforms,
    'totalLivesSaved', total_lives_saved,
    'overallImprovement', overall_improvement,
    'currentRate', ROUND(current_rate::NUMERIC, 2),
    'originalRate', ROUND(original_rate::NUMERIC, 2)
  );
END;
$$;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- ─── Auto-update updated_at timestamp ────────────────────

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_accidents_updated_at
  BEFORE UPDATE ON accidents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_safety_reforms_updated_at
  BEFORE UPDATE ON safety_reforms
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE accidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE safety_reforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE accident_reforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE passenger_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_analysis_results ENABLE ROW LEVEL SECURITY;

-- Public read access for all authenticated users
CREATE POLICY "Allow public read access to accidents"
  ON accidents FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to safety_reforms"
  ON safety_reforms FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to accident_reforms"
  ON accident_reforms FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to passenger_stats"
  ON passenger_stats FOR SELECT
  USING (true);

-- Only service role can insert/update
CREATE POLICY "Allow service role to insert accidents"
  ON accidents FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Allow service role to update accidents"
  ON accidents FOR UPDATE
  USING (auth.role() = 'service_role');

CREATE POLICY "Allow service role to insert reforms"
  ON safety_reforms FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

-- ============================================================================
-- SEED DATA - PASSENGER STATISTICS
-- ============================================================================

-- Insert approximate passenger statistics by year
-- Data sourced from ICAO and IATA annual reports
INSERT INTO passenger_stats (year, total_passengers, total_flights, fatalities, fatal_accidents) VALUES
  (1975, 250000000, 6000000, 828, 18),
  (1976, 275000000, 6500000, 734, 16),
  (1977, 300000000, 7000000, 651, 15),
  (1978, 340000000, 7500000, 754, 17),
  (1979, 380000000, 8000000, 877, 19),
  (1980, 400000000, 8300000, 814, 18),
  (1985, 550000000, 11000000, 1065, 17),
  (1990, 750000000, 14000000, 635, 15),
  (1995, 950000000, 17500000, 557, 12),
  (2000, 1200000000, 21000000, 755, 13),
  (2005, 1450000000, 25000000, 713, 12),
  (2010, 1800000000, 29500000, 626, 11),
  (2015, 2300000000, 34000000, 186, 4),
  (2019, 2700000000, 38900000, 257, 8),
  (2020, 950000000, 16800000, 137, 3),
  (2022, 2100000000, 30500000, 158, 4),
  (2025, 2500000000, 35000000, 72, 2)
ON CONFLICT (year) DO UPDATE SET
  total_passengers = EXCLUDED.total_passengers,
  total_flights = EXCLUDED.total_flights,
  fatalities = EXCLUDED.fatalities,
  fatal_accidents = EXCLUDED.fatal_accidents;

-- ============================================================================
-- COMPLETION
-- ============================================================================

-- Log schema creation
DO $$
BEGIN
  RAISE NOTICE 'Aviation Safety WebApp schema created successfully';
  RAISE NOTICE 'Tables: accidents, safety_reforms, accident_reforms, passenger_stats';
  RAISE NOTICE 'Views: safety_trends, category_summary, reform_effectiveness';
  RAISE NOTICE 'Functions: match_accidents, match_reforms, search_accidents_fts, get_dashboard_summary';
END $$;