/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Reform Database Queries
 * =============================================================================
 * 
 * FILE PATH:    src/lib/database/queries/reform-queries.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Typed query functions for fetching safety reform data from Supabase.
 * Includes reform listing, impact analysis, reform-to-accident linking,
 * and lives-saved estimation queries.
 * 
 * DEPENDENCIES:
 * - src/lib/database/supabase-client.ts
 * - src/lib/database/types.ts
 * 
 * =============================================================================
 */

import { supabase } from '../supabase-client';
import { SafetyReformRow, ReformQueryParams, PaginatedResult, ReformWithAccidents } from '../types';
import { SafetyReform } from '../../data-processing/types';

// ============================================================================
// CORE REFORM QUERIES
// ============================================================================

/**
 * Fetch safety reforms with filtering and pagination
 */
export async function getReforms(
  params: ReformQueryParams = {}
): Promise<PaginatedResult<SafetyReform>> {
  const {
    category,
    yearImplementedAfter,
    yearImplementedBefore,
    minLivesSaved,
    linkedToAccident,
    search,
    page = 1,
    pageSize = 20,
  } = params;

  let query = supabase.from('safety_reforms').select('*', { count: 'exact' });

  // ─── Filters ──────────────────────────────────────
  
  if (category) {
    query = query.eq('category', category);
  }
  
  if (yearImplementedAfter !== undefined) {
    query = query.gte('year_implemented', yearImplementedAfter);
  }
  
  if (yearImplementedBefore !== undefined) {
    query = query.lte('year_implemented', yearImplementedBefore);
  }
  
  if (minLivesSaved !== undefined) {
    query = query.gte('estimated_lives_saved', minLivesSaved);
  }
  
  if (linkedToAccident) {
    // Fetch reform IDs linked to this accident
    const { data: links } = await supabase
      .from('accident_reforms')
      .select('reform_id')
      .eq('accident_id', linkedToAccident);
    
    if (links && links.length > 0) {
      const reformIds = links.map(l => l.reform_id);
      query = query.in('reform_id', reformIds);
    } else {
      return { data: [], count: 0, page, pageSize, totalPages: 0, hasMore: false };
    }
  }
  
  if (search) {
    query = query.or(
      `name.ilike.%${search}%,description.ilike.%${search}%`
    );
  }

  // ─── Sorting ──────────────────────────────────────
  
  query = query.order('year_implemented', { ascending: true });

  // ─── Pagination ───────────────────────────────────
  
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  // ─── Execute ──────────────────────────────────────
  
  const { data, error, count } = await query;

  if (error) {
    throw new Error(`Failed to fetch reforms: ${error.message}`);
  }

  const reforms = (data as SafetyReformRow[] || []).map(rowToReform);

  return {
    data: reforms,
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
    hasMore: from + pageSize < (count || 0),
  };
}

/**
 * Get a single reform by ID with linked accidents
 */
export async function getReformById(
  reformId: string
): Promise<ReformWithAccidents | null> {
  const { data: reformData, error: reformError } = await supabase
    .from('safety_reforms')
    .select('*')
    .eq('reform_id', reformId)
    .single();

  if (reformError || !reformData) {
    if (reformError?.code === 'PGRST116') return null;
    throw new Error(`Failed to fetch reform: ${reformError?.message}`);
  }

  // Fetch linked accidents
  const { data: accidentLinks } = await supabase
    .from('accident_reforms')
    .select(`
      accident_id,
      causal_relationship,
      accidents (id, date, operator, flight_number, total_fatalities)
    `)
    .eq('reform_id', reformId);

  const reform = rowToReform(reformData as SafetyReformRow);
  
  const triggeringAccidents = (accidentLinks || []).map((link: Record<string, unknown>) => {
    const accident = link.accidents as Record<string, unknown> | null;
    return {
      id: accident?.id as string || '',
      date: accident?.date as string || '',
      operator: accident?.operator as string || '',
      flightNumber: accident?.flight_number as string || '',
      fatalities: accident?.total_fatalities as number || 0,
    };
  });

  return { ...reform, triggeringAccidents };
}

// ============================================================================
// REFORM STATISTICS
// ============================================================================

/**
 * Get reforms ranked by estimated lives saved
 */
export async function getMostImpactfulReforms(
  limit: number = 10
): Promise<SafetyReform[]> {
  const { data, error } = await supabase
    .from('safety_reforms')
    .select('*')
    .order('estimated_lives_saved', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch impactful reforms: ${error.message}`);
  }

  return (data as SafetyReformRow[] || []).map(rowToReform);
}

/**
 * Get total estimated lives saved by all reforms
 */
export async function getTotalLivesSaved(): Promise<number> {
  const { data, error } = await supabase
    .from('safety_reforms')
    .select('estimated_lives_saved');

  if (error) {
    throw new Error(`Failed to calculate lives saved: ${error.message}`);
  }

  return (data as SafetyReformRow[]).reduce(
    (sum, reform) => sum + reform.estimated_lives_saved, 
    0
  );
}

/**
 * Get reforms by category with counts
 */
export async function getReformsByCategory(): Promise<
  { category: string; count: number; totalLivesSaved: number }[]
> {
  const { data, error } = await supabase
    .from('safety_reforms')
    .select('category, estimated_lives_saved');

  if (error) {
    throw new Error(`Failed to fetch reform categories: ${error.message}`);
  }

  const categoryMap = new Map<string, { count: number; totalLivesSaved: number }>();

  for (const row of data as SafetyReformRow[]) {
    const existing = categoryMap.get(row.category) || { count: 0, totalLivesSaved: 0 };
    existing.count++;
    existing.totalLivesSaved += row.estimated_lives_saved;
    categoryMap.set(row.category, existing);
  }

  return Array.from(categoryMap.entries())
    .map(([category, stats]) => ({
      category,
      count: stats.count,
      totalLivesSaved: stats.totalLivesSaved,
    }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Get reform implementation timeline (adoption over years)
 */
export async function getReformTimeline(): Promise<
  { year: number; reformName: string; adoptionRate: number }[]
> {
  const { data, error } = await supabase
    .from('safety_reforms')
    .select('name, year_implemented, adoption_timeline')
    .order('year_implemented', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch reform timeline: ${error.message}`);
  }

  const timeline: { year: number; reformName: string; adoptionRate: number }[] = [];

  for (const reform of data as SafetyReformRow[]) {
    if (reform.adoption_timeline) {
      const adoptionData = reform.adoption_timeline as unknown as {
        year: number;
        adoptionRate: number;
      }[];
      
      for (const entry of adoptionData) {
        timeline.push({
          year: entry.year,
          reformName: reform.name,
          adoptionRate: entry.adoptionRate,
        });
      }
    }
  }

  return timeline.sort((a, b) => a.year - b.year);
}

// ============================================================================
// REFORM-ACCIDENT LINKING
// ============================================================================

/**
 * Link a reform to an accident
 */
export async function linkReformToAccident(
  accidentId: string,
  reformId: string,
  relationship: 'direct' | 'contributing' | 'influenced' = 'direct'
): Promise<void> {
  const { error } = await supabase
    .from('accident_reforms')
    .upsert({
      accident_id: accidentId,
      reform_id: reformId,
      causal_relationship: relationship,
    });

  if (error) {
    throw new Error(`Failed to link reform to accident: ${error.message}`);
  }
}

/**
 * Get all reforms linked to a specific accident
 */
export async function getReformsForAccident(
  accidentId: string
): Promise<SafetyReform[]> {
  const { data, error } = await supabase
    .from('accident_reforms')
    .select(`
      reform_id,
      causal_relationship,
      safety_reforms (*)
    `)
    .eq('accident_id', accidentId);

  if (error) {
    throw new Error(`Failed to fetch reforms for accident: ${error.message}`);
  }

  return (data || [])
    .map((link: Record<string, unknown>) => {
      const reform = link.safety_reforms as SafetyReformRow | null;
      if (!reform) return null;
      return rowToReform(reform);
    })
    .filter((r): r is SafetyReform => r !== null);
}

/**
 * Get all accidents linked to a specific reform
 */
export async function getAccidentsForReform(
  reformId: string
): Promise<{ id: string; date: string; operator: string; fatalities: number }[]> {
  const { data, error } = await supabase
    .from('accident_reforms')
    .select(`
      accident_id,
      accidents (id, date, operator, total_fatalities)
    `)
    .eq('reform_id', reformId);

  if (error) {
    throw new Error(`Failed to fetch accidents for reform: ${error.message}`);
  }

  return (data || [])
    .map((link: Record<string, unknown>) => {
      const accident = link.accidents as Record<string, unknown> | null;
      if (!accident) return null;
      return {
        id: accident.id as string,
        date: accident.date as string,
        operator: accident.operator as string,
        fatalities: accident.total_fatalities as number,
      };
    })
    .filter((a): a is NonNullable<typeof a> => a !== null);
}

// ============================================================================
// REFORM IMPACT ANALYSIS
// ============================================================================

/**
 * Calculate estimated impact of all reforms in a category
 */
export async function getReformImpactByCategory(
  category: string
): Promise<{
  reformCount: number;
  totalLivesSaved: number;
  accidentsPrevented: number;
  averageAdoptionYears: number;
}> {
  const { data, error } = await supabase
    .from('safety_reforms')
    .select('*')
    .eq('category', category);

  if (error) {
    throw new Error(`Failed to calculate impact: ${error.message}`);
  }

  const reforms = data as SafetyReformRow[];
  
  return {
    reformCount: reforms.length,
    totalLivesSaved: reforms.reduce((sum, r) => sum + r.estimated_lives_saved, 0),
    accidentsPrevented: Math.round(
      reforms.reduce((sum, r) => sum + r.estimated_lives_saved, 0) / 50
    ), // Rough estimate: 1 accident ≈ 50 lives
    averageAdoptionYears: reforms.length > 0
      ? Math.round(
          reforms.reduce((sum, r) => {
            const timeline = r.adoption_timeline as unknown as { year: number }[];
            if (timeline && timeline.length > 1) {
              return sum + (timeline[timeline.length - 1].year - timeline[0].year);
            }
            return sum + 5; // Default assumption
          }, 0) / reforms.length
        )
      : 0,
  };
}

// ============================================================================
// CONVERSION HELPERS
// ============================================================================

/**
 * Convert database row to application SafetyReform
 */
function rowToReform(row: SafetyReformRow): SafetyReform {
  return {
    reformId: row.reform_id,
    name: row.name,
    description: row.description,
    yearImplemented: row.year_implemented,
    regulatoryBody: row.regulatory_body,
    estimatedLivesSaved: row.estimated_lives_saved,
    category: row.category as SafetyReform['category'],
    adoptionTimeline: row.adoption_timeline
      ? (row.adoption_timeline as unknown as SafetyReform['adoptionTimeline'])
      : undefined,
    note: row.note || undefined,
  };
}