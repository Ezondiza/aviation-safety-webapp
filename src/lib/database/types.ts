/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Database Types
 * =============================================================================
 * 
 * FILE PATH:    src/lib/database/types.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Supabase-specific database types that extend the core application types.
 * These map directly to PostgreSQL table schemas and include Row-Level
 * Security considerations, query parameter types, and pagination helpers.
 * 
 * DEPENDENCIES:
 * - src/lib/data-processing/types.ts
 * 
 * =============================================================================
 */

import { ProcessedAccident, SafetyReform, PassengerStats } from '../data-processing/types';

// ============================================================================
// DATABASE TABLE TYPES (matching PostgreSQL schema)
// ============================================================================

/** Row type for the 'accidents' table */
export interface AccidentRow {
  id: string;
  date: string;
  decade: number;
  
  // Location (stored as JSONB or separate columns)
  location_name: string;
  latitude: number;
  longitude: number;
  airport: string | null;
  region: string;
  
  // Aircraft
  aircraft_type: string;
  registration: string;
  operator: string;
  flight_number: string;
  msn: string | null;
  delivery_year: number | null;
  
  // Second aircraft (nullable)
  second_aircraft_type: string | null;
  second_registration: string | null;
  second_operator: string | null;
  second_flight_number: string | null;
  
  // Fatalities
  total_fatalities: number;
  crew_fatalities: number | null;
  passenger_fatalities: number | null;
  survivors: number | null;
  ground_fatalities: number | null;
  
  // Accident details
  phase: string;
  category: string;
  subcategory: string | null;
  description: string;
  primary_factors: string[];    // PostgreSQL text array
  weather_conditions: string | null;
  
  // Investigation
  investigation_agency: string;
  investigation_year: number;
  key_findings: string[];       // PostgreSQL text array
  report_url: string | null;
  
  // Metadata
  historical_significance: number;
  type: string;
  
  // Computed
  fatal_accident_rate: number | null;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

/** Row type for the 'safety_reforms' table */
export interface SafetyReformRow {
  id: string;
  reform_id: string;
  name: string;
  description: string;
  year_implemented: number;
  regulatory_body: string;
  estimated_lives_saved: number;
  category: string;
  adoption_timeline: Record<string, unknown> | null; // JSONB
  note: string | null;
  created_at: string;
  updated_at: string;
}

/** Row type for the 'accident_reforms' junction table */
export interface AccidentReformRow {
  accident_id: string;
  reform_id: string;
  causal_relationship: string;  // 'direct', 'contributing', 'influenced'
  created_at: string;
}

/** Row type for the 'passenger_stats' table */
export interface PassengerStatsRow {
  year: number;
  total_passengers: number;
  total_flights: number;
  fatalities: number;
  fatal_accidents: number;
  fatalities_per_million_flights: number;
  fatal_accidents_per_million_flights: number;
  created_at: string;
}

// ============================================================================
// QUERY PARAMETER TYPES
// ============================================================================

/** Parameters for querying accidents */
export interface AccidentQueryParams {
  // Filtering
  decade?: number;
  decadeRange?: [number, number];
  category?: string;
  categories?: string[];
  region?: string;
  regions?: string[];
  operator?: string;
  operators?: string[];
  minFatalities?: number;
  maxFatalities?: number;
  search?: string;
  
  // Sorting
  sortBy?: 'date' | 'fatalities' | 'significance' | 'created_at';
  sortOrder?: 'asc' | 'desc';
  
  // Pagination
  page?: number;
  pageSize?: number;
  
  // Selection
  select?: string;  // PostgreSQL column selection
}

/** Parameters for querying reforms */
export interface ReformQueryParams {
  category?: string;
  yearImplementedAfter?: number;
  yearImplementedBefore?: number;
  minLivesSaved?: number;
  linkedToAccident?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

/** Parameters for querying passenger stats */
export interface PassengerStatsQueryParams {
  year?: number;
  yearRange?: [number, number];
  sortBy?: 'year' | 'total_passengers' | 'fatalities_per_million_flights';
  sortOrder?: 'asc' | 'desc';
}

// ============================================================================
// QUERY RESULT TYPES
// ============================================================================

/** Paginated query result */
export interface PaginatedResult<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
}

/** Accident with linked reforms */
export interface AccidentWithReforms extends ProcessedAccident {
  linkedReforms: SafetyReform[];
}

/** Reform with linked accidents */
export interface ReformWithAccidents extends SafetyReform {
  triggeringAccidents: {
    id: string;
    date: string;
    operator: string;
    flightNumber: string;
    fatalities: number;
  }[];
}

// ============================================================================
// DATABASE VIEW TYPES
// ============================================================================

/** Safety trends view (materialized) */
export interface SafetyTrendsView {
  decade: number;
  total_accidents: number;
  total_fatalities: number;
  total_passengers: number;
  fatalities_per_million: number;
  accidents_per_million: number;
  improvement_pct: number;
}

/** Accident category summary view */
export interface CategorySummaryView {
  category: string;
  total_accidents: number;
  total_fatalities: number;
  most_common_phase: string;
  most_effective_reform: string;
  reduction_since_1970s: number;
}

// ============================================================================
// CONVERSION HELPERS
// ============================================================================

/**
 * Convert database row to application ProcessedAccident
 */
export function rowToProcessedAccident(row: AccidentRow): ProcessedAccident {
  return {
    id: row.id,
    date: row.date,
    decade: row.decade,
    location: {
      name: row.location_name,
      coordinates: {
        latitude: row.latitude,
        longitude: row.longitude,
      },
      airport: row.airport || undefined,
      region: row.region as ProcessedAccident['location']['region'],
    },
    aircraft: {
      type: row.aircraft_type,
      registration: row.registration,
      operator: row.operator,
      flightNumber: row.flight_number,
      msn: row.msn || undefined,
      deliveryYear: row.delivery_year || undefined,
    },
    secondAircraft: row.second_aircraft_type
      ? {
          type: row.second_aircraft_type,
          registration: row.second_registration || '',
          operator: row.second_operator || '',
          flightNumber: row.second_flight_number || '',
        }
      : undefined,
    fatalities: {
      total: row.total_fatalities,
      crew: row.crew_fatalities || undefined,
      passengers: row.passenger_fatalities || undefined,
      survivors: row.survivors || undefined,
      groundFatalities: row.ground_fatalities || undefined,
    },
    accident: {
      phase: row.phase as ProcessedAccident['accident']['phase'],
      category: row.category as ProcessedAccident['accident']['category'],
      subcategory: row.subcategory as ProcessedAccident['accident']['subcategory'],
      description: row.description,
      primaryFactors: row.primary_factors,
      weather: row.weather_conditions
        ? { conditions: row.weather_conditions }
        : undefined,
    },
    investigation: {
      agency: row.investigation_agency,
      reportYear: row.investigation_year,
      keyFindings: row.key_findings,
      reportUrl: row.report_url || undefined,
    },
    safetyReforms: [],
    historicalSignificance: row.historical_significance,
    type: row.type,
    fatalAccidentRate: row.fatal_accident_rate || undefined,
  };
}

/**
 * Convert application ProcessedAccident to database row
 */
export function processedAccidentToRow(accident: ProcessedAccident): Omit<AccidentRow, 'created_at' | 'updated_at'> {
  return {
    id: accident.id,
    date: accident.date,
    decade: accident.decade,
    location_name: accident.location.name,
    latitude: accident.location.coordinates.latitude,
    longitude: accident.location.coordinates.longitude,
    airport: accident.location.airport || null,
    region: accident.location.region,
    aircraft_type: accident.aircraft.type,
    registration: accident.aircraft.registration,
    operator: accident.aircraft.operator,
    flight_number: accident.aircraft.flightNumber,
    msn: accident.aircraft.msn || null,
    delivery_year: accident.aircraft.deliveryYear || null,
    second_aircraft_type: accident.secondAircraft?.type || null,
    second_registration: accident.secondAircraft?.registration || null,
    second_operator: accident.secondAircraft?.operator || null,
    second_flight_number: accident.secondAircraft?.flightNumber || null,
    total_fatalities: accident.fatalities.total,
    crew_fatalities: accident.fatalities.crew || null,
    passenger_fatalities: accident.fatalities.passengers || null,
    survivors: accident.fatalities.survivors || null,
    ground_fatalities: accident.fatalities.groundFatalities || null,
    phase: accident.accident.phase,
    category: accident.accident.category,
    subcategory: accident.accident.subcategory || null,
    description: accident.accident.description,
    primary_factors: accident.accident.primaryFactors,
    weather_conditions: accident.accident.weather?.conditions || null,
    investigation_agency: accident.investigation.agency,
    investigation_year: accident.investigation.reportYear,
    key_findings: accident.investigation.keyFindings,
    report_url: accident.investigation.reportUrl || null,
    historical_significance: accident.historicalSignificance,
    type: accident.type,
    fatal_accident_rate: accident.fatalAccidentRate || null,
  };
}