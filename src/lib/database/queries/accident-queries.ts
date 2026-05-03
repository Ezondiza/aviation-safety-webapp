/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Accident Database Queries
 * =============================================================================
 * 
 * FILE PATH:    src/lib/database/queries/accident-queries.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Typed query functions for fetching accident data from Supabase.
 * Includes filtering, pagination, full-text search, and geospatial queries.
 * All functions return strongly-typed results using the database types.
 * 
 * DEPENDENCIES:
 * - src/lib/database/supabase-client.ts
 * - src/lib/database/types.ts
 * 
 * =============================================================================
 */

import { supabase, supabaseServer } from '../supabase-client';
import { 
  AccidentRow, 
  AccidentQueryParams, 
  PaginatedResult,
  AccidentWithReforms,
  rowToProcessedAccident 
} from '../types';
import { ProcessedAccident } from '../../data-processing/types';

// ============================================================================
// CORE QUERIES
// ============================================================================

/**
 * Fetch accidents with full filtering, sorting, and pagination
 */
export async function getAccidents(
  params: AccidentQueryParams = {}
): Promise<PaginatedResult<ProcessedAccident>> {
  const {
    decade,
    decadeRange,
    category,
    categories,
    region,
    regions,
    operator,
    operators,
    minFatalities,
    maxFatalities,
    sortBy = 'date',
    sortOrder = 'desc',
    page = 1,
    pageSize = 50,
    search,
  } = params;

  let query = supabase.from('accidents').select('*', { count: 'exact' });

  // ─── Apply filters ────────────────────────────────
  
  if (decade !== undefined) {
    query = query.eq('decade', decade);
  }
  
  if (decadeRange) {
    query = query
      .gte('decade', decadeRange[0])
      .lte('decade', decadeRange[1]);
  }
  
  if (category) {
    query = query.eq('category', category);
  }
  
  if (categories && categories.length > 0) {
    query = query.in('category', categories);
  }
  
  if (region) {
    query = query.eq('region', region);
  }
  
  if (regions && regions.length > 0) {
    query = query.in('region', regions);
  }
  
  if (operator) {
    query = query.ilike('operator', `%${operator}%`);
  }
  
  if (operators && operators.length > 0) {
    query = query.in('operator', operators);
  }
  
  if (minFatalities !== undefined) {
    query = query.gte('total_fatalities', minFatalities);
  }
  
  if (maxFatalities !== undefined) {
    query = query.lte('total_fatalities', maxFatalities);
  }

  // ─── Full-text search ─────────────────────────────
  
  if (search) {
    query = query.or(
      `description.ilike.%${search}%,` +
      `aircraft_type.ilike.%${search}%,` +
      `operator.ilike.%${search}%,` +
      `location_name.ilike.%${search}%`
    );
  }

  // ─── Sorting ──────────────────────────────────────
  
  query = query.order(sortBy, { ascending: sortOrder === 'asc' });

  // ─── Pagination ───────────────────────────────────
  
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  // ─── Execute ──────────────────────────────────────
  
  const { data, error, count } = await query;

  if (error) {
    console.error('Error fetching accidents:', error);
    throw new Error(`Failed to fetch accidents: ${error.message}`);
  }

  const accidents = (data as AccidentRow[] || []).map(rowToProcessedAccident);

  return {
    data: accidents,
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
    hasMore: from + pageSize < (count || 0),
  };
}

/**
 * Fetch a single accident by ID with linked reforms
 */
export async function getAccidentById(
  id: string
): Promise<AccidentWithReforms | null> {
  // Fetch accident
  const { data: accidentData, error: accidentError } = await supabase
    .from('accidents')
    .select('*')
    .eq('id', id)
    .single();

  if (accidentError || !accidentData) {
    if (accidentError?.code === 'PGRST116') return null; // Not found
    console.error('Error fetching accident:', accidentError);
    throw new Error(`Failed to fetch accident: ${accidentError?.message}`);
  }

  // Fetch linked reforms
  const { data: reformLinks, error: reformLinkError } = await supabase
    .from('accident_reforms')
    .select(`
      reform_id,
      causal_relationship,
      safety_reforms (*)
    `)
    .eq('accident_id', id);

  if (reformLinkError) {
    console.error('Error fetching reform links:', reformLinkError);
  }

  // Convert and attach reforms
  const accident = rowToProcessedAccident(accidentData as AccidentRow);
  
  const linkedReforms = (reformLinks || [])
    .map((link: Record<string, unknown>) => {
      const reform = link.safety_reforms as Record<string, unknown> | null;
      if (!reform) return null;
      return {
        reformId: reform.reform_id as string,
        name: reform.name as string,
        description: reform.description as string,
        yearImplemented: reform.year_implemented as number,
        regulatoryBody: reform.regulatory_body as string,
        estimatedLivesSaved: reform.estimated_lives_saved as number,
        category: reform.category as ProcessedAccident['safetyReforms'][0]['category'],
      };
    })
    .filter(Boolean) as ProcessedAccident['safetyReforms'];

  return {
    ...accident,
    safetyReforms: linkedReforms,
    linkedReforms,
  };
}

// ============================================================================
// AGGREGATION QUERIES
// ============================================================================

/**
 * Get accident counts by decade
 */
export async function getAccidentsByDecade(): Promise<
  { decade: number; count: number; total_fatalities: number }[]
> {
  const { data, error } = await supabase
    .from('accidents')
    .select('decade, total_fatalities');

  if (error) {
    throw new Error(`Failed to fetch decade stats: ${error.message}`);
  }

  const decadeMap = new Map<number, { count: number; total_fatalities: number }>();

  for (const row of data as { decade: number; total_fatalities: number }[]) {
    const existing = decadeMap.get(row.decade) || { count: 0, total_fatalities: 0 };
    existing.count++;
    existing.total_fatalities += row.total_fatalities;
    decadeMap.set(row.decade, existing);
  }

  return Array.from(decadeMap.entries())
    .map(([decade, stats]) => ({
      decade,
      count: stats.count,
      total_fatalities: stats.total_fatalities,
    }))
    .sort((a, b) => a.decade - b.decade);
}

/**
 * Get accident counts by category
 */
export async function getAccidentsByCategory(): Promise<
  { category: string; count: number; total_fatalities: number }[]
> {
  const { data, error } = await supabase
    .from('accidents')
    .select('category, total_fatalities');

  if (error) {
    throw new Error(`Failed to fetch category stats: ${error.message}`);
  }

  const categoryMap = new Map<string, { count: number; total_fatalities: number }>();

  for (const row of data as { category: string; total_fatalities: number }[]) {
    const existing = categoryMap.get(row.category) || { count: 0, total_fatalities: 0 };
    existing.count++;
    existing.total_fatalities += row.total_fatalities;
    categoryMap.set(row.category, existing);
  }

  return Array.from(categoryMap.entries())
    .map(([category, stats]) => ({
      category,
      count: stats.count,
      total_fatalities: stats.total_fatalities,
    }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Get deadliest accidents (top N)
 */
export async function getDeadliestAccidents(limit: number = 10): Promise<ProcessedAccident[]> {
  const { data, error } = await supabase
    .from('accidents')
    .select('*')
    .order('total_fatalities', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch deadliest accidents: ${error.message}`);
  }

  return (data as AccidentRow[] || []).map(rowToProcessedAccident);
}

// ============================================================================
// GEOSPATIAL QUERIES
// ============================================================================

/**
 * Get accidents within a geographic bounding box
 */
export async function getAccidentsInBounds(
  north: number,
  south: number,
  east: number,
  west: number
): Promise<ProcessedAccident[]> {
  const { data, error } = await supabase
    .from('accidents')
    .select('*')
    .gte('latitude', south)
    .lte('latitude', north)
    .gte('longitude', west)
    .lte('longitude', east);

  if (error) {
    throw new Error(`Failed to fetch accidents in bounds: ${error.message}`);
  }

  return (data as AccidentRow[] || []).map(rowToProcessedAccident);
}

/**
 * Get accidents near a specific point (radius in km)
 * Uses Haversine formula approximation
 */
export async function getAccidentsNearPoint(
  latitude: number,
  longitude: number,
  radiusKm: number = 500
): Promise<ProcessedAccident[]> {
  // Approximate degree conversions
  const latDelta = radiusKm / 111.32;
  const lonDelta = radiusKm / (111.32 * Math.cos(latitude * (Math.PI / 180)));

  return getAccidentsInBounds(
    latitude + latDelta,
    latitude - latDelta,
    longitude + lonDelta,
    longitude - lonDelta
  );
}

// ============================================================================
// SEARCH QUERIES
// ============================================================================

/**
 * Full-text search across accidents
 */
export async function searchAccidents(
  searchTerm: string,
  limit: number = 20
): Promise<ProcessedAccident[]> {
  const { data, error } = await supabase
    .from('accidents')
    .select('*')
    .or(
      `description.ilike.%${searchTerm}%,` +
      `aircraft_type.ilike.%${searchTerm}%,` +
      `operator.ilike.%${searchTerm}%,` +
      `location_name.ilike.%${searchTerm}%,` +
      `flight_number.ilike.%${searchTerm}%`
    )
    .order('historical_significance', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to search accidents: ${error.message}`);
  }

  return (data as AccidentRow[] || []).map(rowToProcessedAccident);
}

/**
 * Vector similarity search (for AI-powered semantic search)
 * Requires pgvector extension enabled in Supabase
 */
export async function semanticSearchAccidents(
  embedding: number[],
  limit: number = 10
): Promise<ProcessedAccident[]> {
  const { data, error } = await supabase.rpc('match_accidents', {
    query_embedding: embedding,
    match_threshold: 0.7,
    match_count: limit,
  });

  if (error) {
    throw new Error(`Failed to perform semantic search: ${error.message}`);
  }

  return (data as AccidentRow[] || []).map(rowToProcessedAccident);
}

// ============================================================================
// SERVER-SIDE QUERIES (for API routes)
// ============================================================================

/**
 * Server-side fetch with no pagination (for data export)
 */
export async function getAllAccidentsServer(): Promise<ProcessedAccident[]> {
  const { data, error } = await supabaseServer
    .from('accidents')
    .select('*')
    .order('date', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch all accidents: ${error.message}`);
  }

  return (data as AccidentRow[] || []).map(rowToProcessedAccident);
}

/**
 * Get distinct filter values (for filter dropdowns)
 */
export async function getDistinctValues(
  column: 'category' | 'region' | 'operator' | 'phase'
): Promise<string[]> {
  const { data, error } = await supabase
    .from('accidents')
    .select(column);

  if (error) {
    throw new Error(`Failed to fetch distinct ${column} values: ${error.message}`);
  }

  const values = new Set(
    (data as Record<string, string>[]).map(row => row[column]).filter(Boolean)
  );

  return Array.from(values).sort();
}