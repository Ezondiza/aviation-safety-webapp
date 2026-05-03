/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Analytics Database Queries
 * =============================================================================
 * 
 * FILE PATH:    src/lib/database/queries/analytics-queries.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Advanced analytical SQL queries for safety trend analysis, correlation
 * detection, and statistical computations. Powers the dashboard's key
 * insights and the AI analysis pipeline.
 * 
 * DEPENDENCIES:
 * - src/lib/database/supabase-client.ts
 * - src/lib/database/types.ts
 * 
 * =============================================================================
 */

import { supabase } from '../supabase-client';
import { PassengerStatsRow, SafetyTrendsView, CategorySummaryView } from '../types';
import { PassengerStats } from '../../data-processing/types';

// ============================================================================
// SAFETY TREND QUERIES
// ============================================================================

/**
 * Get safety trends by decade
 * Shows the dramatic improvement in aviation safety
 */
export async function getSafetyTrends(): Promise<SafetyTrendsView[]> {
  const { data, error } = await supabase
    .from('safety_trends')
    .select('*')
    .order('decade', { ascending: true });

  if (error) {
    // Fallback: compute from raw tables if view doesn't exist
    return computeSafetyTrends();
  }

  return data as SafetyTrendsView[];
}

/**
 * Compute safety trends from raw data (fallback)
 */
async function computeSafetyTrends(): Promise<SafetyTrendsView[]> {
  const { data: accidents, error: accidentError } = await supabase
    .from('accidents')
    .select('decade, total_fatalities');

  if (accidentError) {
    throw new Error(`Failed to compute trends: ${accidentError.message}`);
  }

  const { data: passengers, error: passengerError } = await supabase
    .from('passenger_stats')
    .select('*')
    .order('year', { ascending: true });

  if (passengerError) {
    throw new Error(`Failed to fetch passenger stats: ${passengerError.message}`);
  }

  // Group by decade
  const decadeMap = new Map<number, { accidents: number; fatalities: number; passengers: number }>();

  for (const accident of accidents as { decade: number; total_fatalities: number }[]) {
    const existing = decadeMap.get(accident.decade) || { accidents: 0, fatalities: 0, passengers: 0 };
    existing.accidents++;
    existing.fatalities += accident.total_fatalities;
    decadeMap.set(accident.decade, existing);
  }

  for (const stat of passengers as PassengerStatsRow[]) {
    const decade = Math.floor(stat.year / 10) * 10;
    const existing = decadeMap.get(decade) || { accidents: 0, fatalities: 0, passengers: 0 };
    existing.passengers += stat.total_passengers;
    decadeMap.set(decade, existing);
  }

  const trends: SafetyTrendsView[] = [];
  const sortedDecades = Array.from(decadeMap.keys()).sort();

  for (let i = 0; i < sortedDecades.length; i++) {
    const decade = sortedDecades[i];
    const stats = decadeMap.get(decade)!;
    const fatalitiesPerMillion = stats.passengers > 0
      ? (stats.fatalities / stats.passengers) * 1_000_000
      : 0;
    const accidentsPerMillion = stats.passengers > 0
      ? (stats.accidents / stats.passengers) * 1_000_000
      : 0;

    let improvementPct = 0;
    if (i > 0) {
      const prevDecade = sortedDecades[i - 1];
      const prevStats = decadeMap.get(prevDecade)!;
      const prevRate = prevStats.passengers > 0
        ? (prevStats.fatalities / prevStats.passengers) * 1_000_000
        : 0;
      improvementPct = prevRate > 0 ? ((prevRate - fatalitiesPerMillion) / prevRate) * 100 : 0;
    }

    trends.push({
      decade,
      total_accidents: stats.accidents,
      total_fatalities: stats.fatalities,
      total_passengers: stats.passengers,
      fatalities_per_million: Math.round(fatalitiesPerMillion * 100) / 100,
      accidents_per_million: Math.round(accidentsPerMillion * 100) / 100,
      improvement_pct: Math.round(improvementPct * 10) / 10,
    });
  }

  return trends;
}

// ============================================================================
// FATALITY ANALYSIS
// ============================================================================

/**
 * Get fatality statistics over time
 */
export async function getFatalityTrends(): Promise<
  { year: number; fatalities: number; accidents: number; rate: number }[]
> {
  const { data, error } = await supabase
    .from('passenger_stats')
    .select('*')
    .order('year', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch fatality trends: ${error.message}`);
  }

  return (data as PassengerStatsRow[]).map(row => ({
    year: row.year,
    fatalities: row.fatalities,
    accidents: row.fatal_accidents,
    rate: Math.round(row.fatalities_per_million_flights * 100) / 100,
  }));
}

/**
 * Get the safest and deadliest years in aviation history
 */
export async function getExtremeYears(): Promise<{
  deadliest: { year: number; fatalities: number; majorAccident: string };
  safest: { year: number; fatalities: number; notes: string };
}> {
  const { data, error } = await supabase
    .from('passenger_stats')
    .select('*')
    .order('fatalities', { ascending: false })
    .limit(1);

  if (error) {
    throw new Error(`Failed to fetch extreme years: ${error.message}`);
  }

  const deadliestRow = (data as PassengerStatsRow[])[0];

  // Get safest year (least fatalities, excluding zero years)
  const { data: safestData } = await supabase
    .from('passenger_stats')
    .select('*')
    .gt('fatalities', 0)
    .order('fatalities', { ascending: true })
    .limit(1);

  const safestRow = (safestData as PassengerStatsRow[])?.[0];

  return {
    deadliest: {
      year: deadliestRow?.year || 0,
      fatalities: deadliestRow?.fatalities || 0,
      majorAccident: deadliestRow?.year === 2001 ? 'September 11 attacks' : 'Multiple accidents',
    },
    safest: {
      year: safestRow?.year || 0,
      fatalities: safestRow?.fatalities || 0,
      notes: safestRow?.fatal_accidents === 0 
        ? 'Zero fatal accidents' 
        : `${safestRow?.fatal_accidents} fatal accident(s)`,
    },
  };
}

// ============================================================================
// CATEGORY ANALYSIS
// ============================================================================

/**
 * Get accident category breakdown with trends
 */
export async function getCategoryAnalysis(): Promise<CategorySummaryView[]> {
  const { data: accidents, error } = await supabase
    .from('accidents')
    .select('category, phase, total_fatalities, decade');

  if (error) {
    throw new Error(`Failed to fetch category analysis: ${error.message}`);
  }

  const categoryMap = new Map<string, {
    total: number;
    fatalities: number;
    phases: Map<string, number>;
    decades: Map<number, number>;
  }>();

  for (const row of accidents as { category: string; phase: string; total_fatalities: number; decade: number }[]) {
    if (!categoryMap.has(row.category)) {
      categoryMap.set(row.category, {
        total: 0,
        fatalities: 0,
        phases: new Map(),
        decades: new Map(),
      });
    }

    const cat = categoryMap.get(row.category)!;
    cat.total++;
    cat.fatalities += row.total_fatalities;
    cat.phases.set(row.phase, (cat.phases.get(row.phase) || 0) + 1);
    cat.decades.set(row.decade, (cat.decades.get(row.decade) || 0) + 1);
  }

  const results: CategorySummaryView[] = [];

  for (const [category, stats] of categoryMap) {
    // Find most common phase
    let maxPhase = '';
    let maxPhaseCount = 0;
    for (const [phase, count] of stats.phases) {
      if (count > maxPhaseCount) {
        maxPhaseCount = count;
        maxPhase = phase;
      }
    }

    // Calculate reduction since 1970s
    const decade1970s = stats.decades.get(1970) || 0;
    const decade2020s = stats.decades.get(2020) || 0;
    const reduction = decade1970s > 0
      ? Math.round(((decade1970s - decade2020s) / decade1970s) * 100)
      : 0;

    results.push({
      category,
      total_accidents: stats.total,
      total_fatalities: stats.fatalities,
      most_common_phase: maxPhase,
      most_effective_reform: getEffectiveReformForCategory(category),
      reduction_since_1970s: reduction,
    });
  }

  return results.sort((a, b) => b.total_accidents - a.total_accidents);
}

/**
 * Map category to most effective reform
 */
function getEffectiveReformForCategory(category: string): string {
  const reformMap: Record<string, string> = {
    'CFIT': 'EGPWS (Enhanced Ground Proximity Warning System)',
    'midair': 'TCAS (Traffic Collision Avoidance System)',
    'mechanical': 'Enhanced maintenance & inspection programs',
    'weather': 'Advanced weather radar & windshear detection',
    'human_error': 'CRM (Crew Resource Management)',
    'fire': 'Fire-resistant materials & smoke detection',
    'terrorism': 'Reinforced cockpit doors & enhanced screening',
    'shootdown': 'Conflict zone protocols & civilian protection',
  };

  return reformMap[category] || 'Multiple safety improvements';
}

// ============================================================================
// PASSENGER GROWTH ANALYSIS
// ============================================================================

/**
 * Get passenger growth statistics
 */
export async function getPassengerStats(
  startYear?: number,
  endYear?: number
): Promise<PassengerStats[]> {
  let query = supabase
    .from('passenger_stats')
    .select('*')
    .order('year', { ascending: true });

  if (startYear) query = query.gte('year', startYear);
  if (endYear) query = query.lte('year', endYear);

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch passenger stats: ${error.message}`);
  }

  return (data as PassengerStatsRow[]).map(row => ({
    year: row.year,
    totalPassengers: row.total_passengers,
    totalFlights: row.total_flights,
    fatalities: row.fatalities,
    fatalAccidents: row.fatal_accidents,
    fatalitiesPerMillionFlights: row.fatalities_per_million_flights,
    fatalAccidentsPerMillionFlights: row.fatal_accidents_per_million_flights,
  }));
}

/**
 * Get growth vs safety correlation data
 * Shows passenger growth alongside fatality rate decline
 */
export async function getGrowthVsSafety(): Promise<
  { year: number; passengers: number; fatalityRate: number; decade: number }[]
> {
  const stats = await getPassengerStats(1975, 2025);

  return stats.map(s => ({
    year: s.year,
    passengers: s.totalPassengers,
    fatalityRate: Math.round(s.fatalitiesPerMillionFlights * 100) / 100,
    decade: Math.floor(s.year / 10) * 10,
  }));
}

// ============================================================================
// REFORM IMPACT ANALYSIS
// ============================================================================

/**
 * Analyze the impact of a specific reform category over time
 */
export async function analyzeReformImpact(
  reformCategory: string
): Promise<{
  beforeAvg: number;
  afterAvg: number;
  reductionPct: number;
  yearsToFullEffect: number;
}> {
  // Get reforms in this category
  const { data: reforms } = await supabase
    .from('safety_reforms')
    .select('reform_id, year_implemented')
    .eq('category', reformCategory);

  if (!reforms || reforms.length === 0) {
    return { beforeAvg: 0, afterAvg: 0, reductionPct: 0, yearsToFullEffect: 0 };
  }

  const implementationYears = reforms.map(r => r.year_implemented);
  const firstYear = Math.min(...implementationYears);
  const lastYear = Math.max(...implementationYears);

  // Get fatality rates before first reform
  const { data: beforeStats } = await supabase
    .from('passenger_stats')
    .select('fatalities_per_million_flights')
    .gte('year', firstYear - 10)
    .lt('year', firstYear);

  // Get fatality rates after full implementation
  const { data: afterStats } = await supabase
    .from('passenger_stats')
    .select('fatalities_per_million_flights')
    .gt('year', lastYear)
    .lte('year', lastYear + 15);

  const beforeAvg = beforeStats && beforeStats.length > 0
    ? beforeStats.reduce((sum, s) => sum + s.fatalities_per_million_flights, 0) / beforeStats.length
    : 0;

  const afterAvg = afterStats && afterStats.length > 0
    ? afterStats.reduce((sum, s) => sum + s.fatalities_per_million_flights, 0) / afterStats.length
    : 0;

  return {
    beforeAvg: Math.round(beforeAvg * 100) / 100,
    afterAvg: Math.round(afterAvg * 100) / 100,
    reductionPct: beforeAvg > 0 ? Math.round(((beforeAvg - afterAvg) / beforeAvg) * 100) : 0,
    yearsToFullEffect: lastYear - firstYear,
  };
}

// ============================================================================
// DASHBOARD SUMMARY
// ============================================================================

/**
 * Get key metrics for the dashboard hero section
 */
export async function getDashboardSummary(): Promise<{
  totalAccidents: number;
  totalFatalities: number;
  totalReforms: number;
  totalLivesSaved: number;
  overallImprovement: number;
  currentRate: number;
  originalRate: number;
}> {
  // Total accidents
  const { count: totalAccidents } = await supabase
    .from('accidents')
    .select('*', { count: 'exact', head: true });

  // Total fatalities
  const { data: fatalityData } = await supabase
    .from('accidents')
    .select('total_fatalities');
  
  const totalFatalities = (fatalityData || []).reduce(
    (sum, a) => sum + a.total_fatalities, 0
  );

  // Total reforms
  const { count: totalReforms } = await supabase
    .from('safety_reforms')
    .select('*', { count: 'exact', head: true });

  // Total lives saved
  const { data: reformData } = await supabase
    .from('safety_reforms')
    .select('estimated_lives_saved');
  
  const totalLivesSaved = (reformData || []).reduce(
    (sum, r) => sum + r.estimated_lives_saved, 0
  );

  // Fatality rates
  const { data: earliestStats } = await supabase
    .from('passenger_stats')
    .select('fatalities_per_million_flights')
    .order('year', { ascending: true })
    .limit(1);

  const { data: latestStats } = await supabase
    .from('passenger_stats')
    .select('fatalities_per_million_flights')
    .order('year', { ascending: false })
    .limit(1);

  const originalRate = earliestStats?.[0]?.fatalities_per_million_flights || 0;
  const currentRate = latestStats?.[0]?.fatalities_per_million_flights || 0;
  const overallImprovement = originalRate > 0
    ? Math.round(((originalRate - currentRate) / originalRate) * 100)
    : 0;

  return {
    totalAccidents: totalAccidents || 0,
    totalFatalities,
    totalReforms: totalReforms || 0,
    totalLivesSaved,
    overallImprovement,
    currentRate: Math.round(currentRate * 100) / 100,
    originalRate: Math.round(originalRate * 100) / 100,
  };
}